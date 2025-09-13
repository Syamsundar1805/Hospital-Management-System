package com.hospital.management.service;

import com.hospital.management.dto.AppointmentDTO;
import com.hospital.management.dto.PatientDashboardDTO;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.model.*;
import com.hospital.management.repository.*;
import jakarta.validation.Valid;
import jakarta.validation.Validator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.ZonedDateTime;
import java.util.List;

@Service
public class PatientService {

    private static final Logger logger = LoggerFactory.getLogger(PatientService.class);

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final MedicalHistoryRepository medicalHistoryRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;
    private final InvoiceRepository invoiceRepository;
    private final PharmacyRepository pharmacyRepository;
    private final Validator validator;

    public PatientService(PatientRepository patientRepository,
                          AppointmentRepository appointmentRepository,
                          PrescriptionRepository prescriptionRepository,
                          MedicalHistoryRepository medicalHistoryRepository,
                          NotificationRepository notificationRepository,
                          NotificationService notificationService,
                          InvoiceRepository invoiceRepository,
                          PharmacyRepository pharmacyRepository,
                          Validator validator) {
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.medicalHistoryRepository = medicalHistoryRepository;
        this.notificationRepository = notificationRepository;
        this.notificationService = notificationService;
        this.invoiceRepository = invoiceRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.validator = validator;
    }

    // =============================
    // Utility
    // =============================
    public Patient getCurrentPatient() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return patientRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
    }

    // =============================
    // Profile
    // =============================
    public String updateProfile(@Valid Patient updatedPatient) {
        Patient patient = getCurrentPatient();
        patient.setName(updatedPatient.getName());
        patient.setDob(updatedPatient.getDob());
        patient.setContact(updatedPatient.getContact());
        patient.setGender(updatedPatient.getGender());
        patient.setEmergencyContactName(updatedPatient.getEmergencyContactName());
        patient.setEmergencyContactPhone(updatedPatient.getEmergencyContactPhone());
        patient.setUpdatedAt(ZonedDateTime.now());

        var violations = validator.validate(patient);
        if (!violations.isEmpty()) {
            throw new jakarta.validation.ConstraintViolationException(violations);
        }

        patientRepository.save(patient);
        logger.info("Patient profile updated: {}", patient.getId());
        return "Patient profile updated successfully";
    }

    // =============================
    // Appointment
    // =============================
    public String bookAppointment(@Valid AppointmentDTO dto) {
        Patient patient = getCurrentPatient();

        if (appointmentRepository.existsByDoctorIdAndAppointmentDateTime(dto.getDoctorId(), dto.getAppointmentDateTime())) {
            throw new IllegalStateException("Doctor is not available at the selected time.");
        }

        Appointment appointment = Appointment.builder()
                .patientId(patient.getId())
                .appointmentDateTime(dto.getAppointmentDateTime())
                .purpose(dto.getPurpose())
                .status(AppointmentStatus.PENDING)
                .doctorId(dto.getDoctorId())
                .build();

        var violations = validator.validate(appointment);
        if (!violations.isEmpty()) {
            throw new jakarta.validation.ConstraintViolationException(violations);
        }

        appointmentRepository.save(appointment);

        // Generate invoice WITHOUT doctorId
        Invoice invoice = Invoice.builder()
                .patientId(patient.getId())
                .createdAt(ZonedDateTime.now())
                .updatedAt(ZonedDateTime.now())
                .amount(new BigDecimal("100.00")) // Flat consultation fee
                .status(InvoiceStatus.ISSUED)
                .details("Appointment fee for " + dto.getPurpose())
                .build();
        invoiceRepository.save(invoice);

        // Send notifications
        notificationService.notifyPatient(patient.getId(), "Appointment booked successfully with doctor.");
        notificationService.notifyDoctor(dto.getDoctorId(), "New appointment scheduled.");
        notificationService.notifyAdmin("New appointment booked by patient " + patient.getName());

        logger.info("Appointment booked: {}", appointment.getId());
        return "Appointment booked successfully. Invoice generated.";
    }

    public String cancelAppointment(String id) {
        Patient patient = getCurrentPatient();
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getPatientId().equals(patient.getId())) {
            throw new ResourceNotFoundException("Unauthorized action.");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);

        // Cancel pending invoices
        List<Invoice> invoices = invoiceRepository.findByPatientIdAndStatus(patient.getId(), InvoiceStatus.ISSUED);
        invoices.forEach(invoice -> {
            invoice.setStatus(InvoiceStatus.CANCELLED);
            invoiceRepository.save(invoice);
        });

        notificationService.notifyPatient(patient.getId(), "Your appointment has been cancelled.");
        notificationService.notifyDoctor(appointment.getDoctorId(), "Patient cancelled the appointment.");
        notificationService.notifyAdmin("Appointment cancelled by patient " + patient.getName());

        logger.info("Appointment cancelled: {}", id);
        return "Appointment cancelled successfully";
    }

    public String rescheduleAppointment(String id, @Valid AppointmentDTO dto) {
        Patient patient = getCurrentPatient();
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getPatientId().equals(patient.getId())) {
            throw new ResourceNotFoundException("Unauthorized action.");
        }

        if (appointmentRepository.existsByDoctorIdAndAppointmentDateTime(dto.getDoctorId(), dto.getAppointmentDateTime())) {
            throw new IllegalStateException("Doctor is not available at the new time.");
        }

        appointment.setAppointmentDateTime(dto.getAppointmentDateTime());
        appointment.setPurpose(dto.getPurpose());
        appointment.setStatus(AppointmentStatus.RESCHEDULED);

        var violations = validator.validate(appointment);
        if (!violations.isEmpty()) {
            throw new jakarta.validation.ConstraintViolationException(violations);
        }

        appointmentRepository.save(appointment);

        notificationService.notifyPatient(patient.getId(), "Your appointment has been rescheduled.");
        notificationService.notifyDoctor(dto.getDoctorId(), "Appointment rescheduled by patient.");
        notificationService.notifyAdmin("Appointment rescheduled by patient " + patient.getName());

        logger.info("Appointment rescheduled: {}", id);
        return "Appointment rescheduled successfully";
    }

    public Page<Appointment> getAppointments(int page, int size, String sortBy, String search, String status) {
        Patient patient = getCurrentPatient();
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));

        if (status != null && !status.isEmpty()) {
            try {
                return appointmentRepository.findByPatientIdAndStatus(
                        patient.getId(),
                        AppointmentStatus.valueOf(status.toUpperCase()),
                        pageable
                );
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid status: " + status);
            }
        }

        if (search != null && !search.isEmpty()) {
            // Use findByPatientId with custom filtering manually
            Page<Appointment> appointments = appointmentRepository.findByPatientId(patient.getId(), pageable);
            return appointmentRepository.findByPatientIdAndPurposeContainingIgnoreCase(patient.getId(), search, pageable);

        }

        return appointmentRepository.findByPatientId(patient.getId(), pageable);
    }

    // =============================
    // Prescriptions & Medical History
    // =============================
    public Page<Prescription> getPrescriptions(int page, int size, String sortBy) {
        Patient patient = getCurrentPatient();
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        return prescriptionRepository.findByPatientId(patient.getId(), pageable);
    }

    public Page<MedicalHistory> getMedicalHistory(int page, int size, String sortBy) {
        Patient patient = getCurrentPatient();
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        return medicalHistoryRepository.findByPatientId(patient.getId(), pageable);
    }

    // =============================
    // Dashboard Summary
    // =============================
    public PatientDashboardDTO getDashboard() {
        Patient patient = getCurrentPatient();

        long totalAppointments = appointmentRepository.countByPatientId(patient.getId());
        long upcomingAppointments = appointmentRepository.countByPatientIdAndStatus(patient.getId(), AppointmentStatus.PENDING);
        long cancelledAppointments = appointmentRepository.countByPatientIdAndStatus(patient.getId(), AppointmentStatus.CANCELLED);

        long prescriptionsCount = prescriptionRepository.countByPatientId(patient.getId());
        long medicalHistoryCount = medicalHistoryRepository.countByPatientId(patient.getId());

        long invoiceCount = invoiceRepository.countByPatientId(patient.getId());
        long pendingInvoices = invoiceRepository.countByPatientIdAndStatus(patient.getId(), InvoiceStatus.ISSUED);

        // Calculate total paid manually
        List<Invoice> paidInvoices = invoiceRepository.findByPatientIdAndStatus(patient.getId(), InvoiceStatus.PAID);
        BigDecimal totalPaidInvoices = paidInvoices.stream()
                .map(Invoice::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Count pharmacy orders manually if repository method does not exist
        long pharmacyOrders = pharmacyRepository.findByPatientId(patient.getId()).size();


        return PatientDashboardDTO.builder()
                .totalAppointments(totalAppointments)
                .upcomingAppointments(upcomingAppointments)
                .cancelledAppointments(cancelledAppointments)
                .prescriptionsCount(prescriptionsCount)
                .medicalHistoryCount(medicalHistoryCount)
                .invoiceCount(invoiceCount)
                .pendingInvoices(pendingInvoices)
                .totalPaidInvoices(totalPaidInvoices)
                .pharmacyOrders(pharmacyOrders)
                .build();
    }
}
