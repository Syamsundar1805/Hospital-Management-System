package com.hospital.management.repository;

import com.hospital.management.model.Pharmacy;
import com.hospital.management.model.Role;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;
import java.util.Optional;

public interface PharmacyRepository extends MongoRepository<Pharmacy, String> {
    
    Optional<Pharmacy> findByEmail(String email);
    
    Optional<Pharmacy> findByContact(String contact);
    
    Optional<Pharmacy> findByUniqueId(String uniqueId);
    
    List<Pharmacy> findByPatientId(String patientId);
    
    @Query("{'name': {'$regex': ?0, '$options': 'i'}}")
    Page<Pharmacy> findByNameContainingIgnoreCase(String name, Pageable pageable);
    
    @Query("{'email': {'$regex': ?0, '$options': 'i'}}")
    Page<Pharmacy> findByEmailContainingIgnoreCase(String email, Pageable pageable);
    
    @Query("{'$or': [{'name': {'$regex': ?0, '$options': 'i'}}, {'email': {'$regex': ?1, '$options': 'i'}}]}")
    Page<Pharmacy> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String name, String email, Pageable pageable);
    
    List<Pharmacy> findByActive(boolean active);
    
    List<Pharmacy> findByActiveAndRole(boolean active, Role role);
    
    @Query("{'role': ?0}")
    List<Pharmacy> findAllByRole(Role role);
    
    long countByActive(boolean active);
    
    boolean existsByEmail(String email);
    
    boolean existsByContact(String contact);
    
    boolean existsByUniqueId(String uniqueId);
}