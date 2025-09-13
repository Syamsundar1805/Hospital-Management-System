package com.hospital.management.repository;

import com.hospital.management.model.Medicine;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;


public interface MedicineRepository extends MongoRepository<Medicine, String> {
    List<Medicine> findByPharmacyId(String pharmacyId);
    List<Medicine> findByNameContainingIgnoreCase(String name);
}
