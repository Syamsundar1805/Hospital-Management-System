package com.hospital.management.repository;

import com.hospital.management.model.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PatientRepository extends MongoRepository<Patient, String> {
    Optional<Patient> findByEmail(String email);

    Optional<Patient> findByContact(String contact);

    Page<Patient> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String name, String email, Pageable pageable);

    Page<Patient> findByDobBetween(LocalDate start, LocalDate end, Pageable pageable);

    Page<Patient> findByMedicalHistoryIdsContaining(String medicalHistoryId, Pageable pageable); // Added for medical history queries


    List<Patient> findByNameContainingIgnoreCase(String name);

    List<Patient> findByAssignedDoctorId(String doctorId);

}
