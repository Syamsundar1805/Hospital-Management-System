package com.hospital.management.repository;

import com.hospital.management.model.MedicalHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.ZonedDateTime;

public interface MedicalHistoryRepository extends MongoRepository<MedicalHistory, String> {
    Page<MedicalHistory> findByPatientId(String patientId, Pageable pageable); // Changed to Page

    Page<MedicalHistory> findByDescriptionContainingIgnoreCase(String search, Pageable pageable);

    Page<MedicalHistory> findByPatientIdAndDescriptionContainingIgnoreCase(String patientId, String search, Pageable pageable);

    Page<MedicalHistory> findByRecordDateBetween(ZonedDateTime start, ZonedDateTime end, Pageable pageable); // Added for date range

    long countByPatientId(String patientId);

}