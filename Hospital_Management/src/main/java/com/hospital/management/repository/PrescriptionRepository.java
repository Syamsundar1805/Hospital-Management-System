package com.hospital.management.repository;

import com.hospital.management.model.Prescription;
import com.hospital.management.model.PrescriptionStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.ZonedDateTime;

public interface PrescriptionRepository extends MongoRepository<Prescription, String> {

    Page<Prescription> findByPatientId(String patientId, Pageable pageable);
    Page<Prescription> findByDoctorId(String doctorId, Pageable pageable);

    Page<Prescription> findByNotesContainingIgnoreCase(String search, Pageable pageable);
    Page<Prescription> findByPatientIdAndNotesContainingIgnoreCase(String patientId, String search, Pageable pageable);

    // Filter by date
    Page<Prescription> findByCreatedDateBetween(ZonedDateTime start, ZonedDateTime end, Pageable pageable);

    // For pharmacy
    Page<Prescription> findByPharmacyOrderId(String pharmacyOrderId, Pageable pageable);

    long countByPatientId(String patientId);
    
    Page<Prescription> findByStatus(PrescriptionStatus status, Pageable pageable);
}
