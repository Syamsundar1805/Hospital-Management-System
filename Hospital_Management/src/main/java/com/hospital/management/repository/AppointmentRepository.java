package com.hospital.management.repository;

import com.hospital.management.model.Appointment;
import com.hospital.management.model.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.ZonedDateTime;
import java.util.List;

public interface AppointmentRepository extends MongoRepository<Appointment, String> {

    // Basic queries
    Page<Appointment> findByPatientId(String patientId, Pageable pageable);
    Page<Appointment> findByDoctorId(String doctorId, Pageable pageable);

    // Status-based queries
    Page<Appointment> findByStatus(AppointmentStatus status, Pageable pageable);
    Page<Appointment> findByPatientIdAndStatus(String patientId, AppointmentStatus status, Pageable pageable);
    Page<Appointment> findByDoctorIdAndStatus(String doctorId, AppointmentStatus status, Pageable pageable);

    // Time range query
    Page<Appointment> findByAppointmentDateTimeBetween(ZonedDateTime start, ZonedDateTime end, Pageable pageable);

    // For dashboards
    List<Appointment> findTop5ByDoctorIdAndStatusOrderByAppointmentDateTimeAsc(String doctorId, AppointmentStatus status);

    // Invoice linkage
    Page<Appointment> findByInvoiceId(String invoiceId, Pageable pageable);

    // Existence checks
    boolean existsByDoctorIdAndPatientId(String doctorId, String patientId);
    boolean existsByDoctorIdAndAppointmentDateTime(String doctorId, ZonedDateTime appointmentDateTime);

    // Aggregation-like queries
    long countByStatus(AppointmentStatus status);
    long countByPatientId(String patientId);
    long countByPatientIdAndStatus(String patientId, AppointmentStatus status);
    long countByDoctorId(String doctorId);
    
    Page<Appointment> findByPurposeContainingIgnoreCase(String purpose, Pageable pageable); // ✅ Required for search
    Page<Appointment> findByDoctorIdAndPurposeContainingIgnoreCase(String doctorId, String purpose, Pageable pageable);
    
    Page<Appointment> findByPatientIdAndPurposeContainingIgnoreCase(String patientId, String purpose, Pageable pageable);


    List<Appointment> findByDoctorId(String doctorId); // ✅ Needed for service
    List<Appointment> findByPatientId(String patientId); // ✅ Needed for service
    
    List<Appointment> findByPatientEmail(String email);

}
