package com.hospital.management.service;

import com.hospital.management.dto.PrescriptionDTO;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.model.*;
import com.hospital.management.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.*;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class DoctorService {

    private static final Logger logger = LoggerFactory.getLogger(DoctorService.class);

    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final MedicalHistoryRepository medicalHistoryRepository;
    private final NotificationRepository notificationRepository;
    private final InvoiceRepository invoiceRepository;
    private final NotificationService notificationService;
    private final JavaMailSender mailSender;
    private final PatientRepository patientRepository;
    private final PharmacyRepository pharmacyRepository;

    public DoctorService(DoctorRepository doctorRepository,
                         AppointmentRepository appointmentRepository,
                         PrescriptionRepository prescriptionRepository,
                         MedicalHistoryRepository medicalHistoryRepository,
                         NotificationRepository notificationRepository,
                         InvoiceRepository invoiceRepository,
                         NotificationService notificationService,
                         JavaMailSender mailSender,
                         PatientRepository patientRepository,
                         PharmacyRepository pharmacyRepository) {
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.medicalHistoryRepository = medicalHistoryRepository;
        this.notificationRepository = notificationRepository;
        this.invoiceRepository = invoiceRepository;
        this.notificationService = notificationService;
        this.mailSender = mailSender;
        this.patientRepository = patientRepository;
        this.pharmacyRepository = pharmacyRepository;
    }

    /**
     * Get currently logged-in doctor from security context
     */
    public Doctor getCurrentDoctor() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return doctorRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
    }

    /**
     * Update doctor profile
     */
    public String updateProfile(@Valid Doctor updatedDoctor) {
        Doctor doctor = getCurrentDoctor();
        doctor.setName(updatedDoctor.getName());
        doctor.setSpecialization(updatedDoctor.getSpecialization());
        doctor.setContact(updatedDoctor.getContact());
        doctor.setGender(updatedDoctor.getGender());
        doctor.setSchedule(updatedDoctor.getSchedule());
        doctor.setUpdatedAt(ZonedDateTime.now());
        doctorRepository.save(doctor);
        logger.info("Doctor profile updated: {}", doctor.getId());
        return "Doctor profile updated successfully";
    }

    /**
     * Set doctor availability schedule
     */
    public String setAvailability(String schedule) {
        Doctor doctor = getCurrentDoctor();
        doctor.setSchedule(schedule);
        doctor.setUpdatedAt(ZonedDateTime.now());
        doctorRepository.save(doctor);
        logger.info("Doctor availability set: {}", doctor.getId());
        return "Availability updated successfully";
    }

    /**
     * Get appointments for the logged-in doctor with filtering
     */
    public Page<Appointment> getAppointments(int page, int size, String sortBy, String search, String status) {
        Doctor doctor = getCurrentDoctor();
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        if (status != null && !status.isBlank()) {
            return appointmentRepository.findByDoctorIdAndStatus(
                    doctor.getId(),
                    AppointmentStatus.valueOf(status.toUpperCase()),
                    pageable
            );
        }
        if (search != null && !search.isEmpty()) {
            return appointmentRepository.findByDoctorIdAndPurposeContainingIgnoreCase(
                    doctor.getId(),
                    search,
                    pageable
            );
        }
        return appointmentRepository.findByDoctorId(doctor.getId(), pageable);
    }

    /**
     * Accept an appointment after checking conflicts
     */
    public String acceptAppointment(String id) {
        Doctor doctor = getCurrentDoctor();
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getDoctorId().equals(doctor.getId())) {
            throw new RuntimeException("Unauthorized access to appointment");
        }

        // Prevent overlapping appointments
        boolean conflict = appointmentRepository.existsByDoctorIdAndAppointmentDateTime(
                doctor.getId(),
                appointment.getAppointmentDateTime()
        );
        if (conflict) {
            throw new RuntimeException("Conflict: Another appointment already scheduled at this time");
        }

        appointment.setStatus(AppointmentStatus.CONFIRMED);
        appointmentRepository.save(appointment);

        // Notify patient
        Notification notification = Notification.builder()
                .userId(appointment.getPatientId())
                .message("Your appointment has been confirmed: " + appointment.getAppointmentDateTime())
                .notificationDateTime(ZonedDateTime.now())
                .read(false)
                .build();
        notificationRepository.save(notification);

        notificationService.notifyPatient(appointment.getPatientId(), "Appointment confirmed");
        sendConfirmationEmail(appointment);

        logger.info("Appointment accepted: {}", id);
        return "Appointment confirmed successfully";
    }

    private void sendConfirmationEmail(Appointment appointment) {
        Patient patient = patientRepository.findById(appointment.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(patient.getEmail());
        message.setSubject("Appointment Confirmation");
        message.setText("Dear " + patient.getName() + ",\n\nYour appointment with the doctor on "
                + appointment.getAppointmentDateTime() + " has been confirmed.\n\nRegards,\nHospital Team");

        mailSender.send(message);
    }

    /**
     * Reject appointment
     */
    public String rejectAppointment(String id) {
        Doctor doctor = getCurrentDoctor();
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getDoctorId().equals(doctor.getId())) {
            throw new RuntimeException("Unauthorized access to appointment");
        }

        appointment.setStatus(AppointmentStatus.REJECTED);
        appointmentRepository.save(appointment);

        Notification notification = Notification.builder()
                .userId(appointment.getPatientId())
                .message("Your appointment was rejected by the doctor")
                .notificationDateTime(ZonedDateTime.now())
                .read(false)
                .build();
        notificationRepository.save(notification);

        notificationService.notifyPatient(appointment.getPatientId(), "Appointment rejected");
        logger.info("Appointment rejected: {}", id);

        return "Appointment rejected successfully";
    }

    /**
     * Add prescription and automatically generate invoice
     */
    public String addPrescription(@Valid PrescriptionDTO dto) {
        Doctor doctor = getCurrentDoctor();

        if (!appointmentRepository.existsByDoctorIdAndPatientId(doctor.getId(), dto.getPatientId())) {
            throw new RuntimeException("Doctor is not assigned to this patient");
        }

        // Save prescription
        Prescription prescription = Prescription.builder()
                .doctorId(doctor.getId())
                .patientId(dto.getPatientId())
                .items(dto.getMedicines()) // ✅ fixed
                .notes(dto.getNotes())
                .createdDate(ZonedDateTime.now())
                .updatedDate(ZonedDateTime.now())
                .build();
        prescriptionRepository.save(prescription);
        // Link to medical history
        MedicalHistory history = MedicalHistory.builder()
                .patientId(dto.getPatientId())
                .recordDate(ZonedDateTime.now())
                .description("Prescription issued: " + dto.getNotes())
                .relatedPrescriptionIds(List.of(prescription.getId()))
                .build();
        medicalHistoryRepository.save(history);

        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
        if (patient.getMedicalHistoryIds() == null) {
            patient.setMedicalHistoryIds(new ArrayList<>());
        }
        patient.getMedicalHistoryIds().add(history.getId());
        patientRepository.save(patient);

        // Generate automatic invoice
        Invoice invoice = Invoice.builder()
                .patientId(dto.getPatientId())                
                .status(InvoiceStatus.ISSUED) // ✅ Make sure PENDING exists in enum
                .createdAt(ZonedDateTime.now())
                .updatedAt(ZonedDateTime.now())
                .total(new BigDecimal("50.00"))
                .build();
        invoiceRepository.save(invoice);
        // Notify patient
        Notification notification = Notification.builder()
                .userId(dto.getPatientId())
                .message("A new prescription has been issued by Dr. " + doctor.getName())
                .notificationDateTime(ZonedDateTime.now())
                .read(false)
                .build();
        notificationRepository.save(notification);

        notificationService.notifyPatient(dto.getPatientId(), "New prescription issued");

        logger.info("Prescription added: {}", prescription.getId());
        return "Prescription added and invoice generated successfully";
    }

    /**
     * Get patient prescription history
     */
    public Page<Prescription> getPatientHistory(String patientId, int page, int size, String sortBy) {
        Doctor doctor = getCurrentDoctor();
        if (!appointmentRepository.existsByDoctorIdAndPatientId(doctor.getId(), patientId)) {
            throw new RuntimeException("Doctor not assigned to this patient");
        }
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        return prescriptionRepository.findByPatientId(patientId, pageable);
    }

	public List<Doctor> getAllDoctors() {
        logger.info("Fetching all doctors from database");
        return doctorRepository.findAll();
    }
	
	public List<Patient> searchPatients(String term) {
	    return patientRepository.findByNameContainingIgnoreCase(term);
	}
	
	public Doctor getDoctorById(String id) {
		Optional<Doctor> byId = doctorRepository.findById(id);
		return byId.get();
	}

	public List<Patient> getAllPatientsForCurrentDoctor() {
	    String username = SecurityContextHolder.getContext().getAuthentication().getName();

	    Doctor doctor = doctorRepository.findByEmail(username)
	            .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with email: " + username));

	    logger.info("Fetching patients for doctor: {}", doctor.getName());

	    return patientRepository.findByAssignedDoctorId(doctor.getId()); // ✅ doctor.getId() is String
	}

}
