package com.hospital.management.service;

import com.hospital.management.dto.AppointmentDTO;
import com.hospital.management.exception.DuplicateResourceException;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.model.*;
import com.hospital.management.repository.AppointmentRepository;
import com.hospital.management.repository.DoctorRepository;
import com.hospital.management.repository.PatientRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.time.ZonedDateTime;
import java.util.List;

@Service
public class AppointmentService {

    private static final Logger logger = LoggerFactory.getLogger(AppointmentService.class);

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              DoctorRepository doctorRepository,
                              PatientRepository patientRepository) {
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
    }

    // Book appointment
    public Appointment bookAppointment(AppointmentDTO appointmentDTO, String email) {
        logger.info("Booking appointment for patient: {}", email);

        Patient patient = patientRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with email: " + email));

        Doctor doctor = doctorRepository.findById(appointmentDTO.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + appointmentDTO.getDoctorId()));

        if (appointmentRepository.existsByDoctorIdAndAppointmentDateTime(doctor.getId(), appointmentDTO.getAppointmentDateTime())) {
            throw new DuplicateResourceException("Doctor already has an appointment at this time");
        }

        Appointment appointment = new Appointment();
        appointment.setAppointmentDateTime(appointmentDTO.getAppointmentDateTime());
        appointment.setPurpose(appointmentDTO.getPurpose());
        appointment.setDoctorId(doctor.getId());
        appointment.setPatientId(patient.getId());
        appointment.setPatientEmail(patient.getEmail());   // ✅ FIX added
        appointment.setStatus(AppointmentStatus.BOOKED);

        return appointmentRepository.save(appointment);
    }


    public Appointment getAppointment(String id) {
        logger.info("Fetching appointment ID: {}", id);
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
    }

    public Page<Appointment> getAllAppointments(int page, int size, String sortBy, String search, String status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy).ascending());
        if (status != null && !status.isBlank()) {
            return appointmentRepository.findByStatus(AppointmentStatus.valueOf(status.toUpperCase()), pageable);
        }
        if (search != null && !search.isEmpty()) {
            return appointmentRepository.findByPurposeContainingIgnoreCase(search, pageable);
        }
        return appointmentRepository.findAll(pageable);
    }

    public List<Appointment> getAppointmentsForDoctor(String doctorId) {
        return appointmentRepository.findByDoctorId(doctorId);
    }

    public List<Appointment> getAppointmentsForPatient(String patientId) {
        return appointmentRepository.findByPatientId(patientId);
    }

    public Appointment cancelAppointment(String appointmentId) {
        Appointment appointment = getAppointment(appointmentId);
        appointment.setStatus(AppointmentStatus.CANCELLED);
        return appointmentRepository.save(appointment);
    }

    public Appointment rescheduleAppointment(String appointmentId, ZonedDateTime newDateTime) {
        Appointment appointment = getAppointment(appointmentId);
        if (appointmentRepository.existsByDoctorIdAndAppointmentDateTime(appointment.getDoctorId(), newDateTime)) {
            throw new DuplicateResourceException("Doctor already has an appointment at this time");
        }
        appointment.setAppointmentDateTime(newDateTime);
        appointment.setStatus(AppointmentStatus.RESCHEDULED);
        return appointmentRepository.save(appointment);
    }

    public List<Appointment> getAppointmentsForPatientEmail(String email) {
        return appointmentRepository.findByPatientEmail(email);
        // If your Appointment entity has relation: return appointmentRepository.findByPatient_Email(email);
    }

}
