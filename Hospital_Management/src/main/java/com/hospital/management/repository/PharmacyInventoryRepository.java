package com.hospital.management.repository;

import com.hospital.management.model.InventoryItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface PharmacyInventoryRepository extends MongoRepository<InventoryItem, String> {
    Optional<InventoryItem> findBySku(String sku);

    Page<InventoryItem> findByNameContainingIgnoreCase(String name, Pageable pageable);

    boolean existsBySku(String sku);
}
