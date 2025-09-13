package com.hospital.management.service;

import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.model.PharmacyOrder;
import com.hospital.management.model.PharmacyOrderStatus;
import com.hospital.management.repository.PharmacyOrderRepository;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.time.ZonedDateTime;
import java.util.Optional;

@Service
public class PharmacyService {

    private final PharmacyOrderRepository pharmacyRepository;

    public PharmacyService(PharmacyOrderRepository pharmacyRepository) {
        this.pharmacyRepository = pharmacyRepository;
    }

    public PharmacyOrder createOrder(PharmacyOrder order) {
        order.setStatus(PharmacyOrderStatus.PROCESSING);
        order.setCreatedAt(ZonedDateTime.now());
        order.setUpdatedAt(ZonedDateTime.now());
        return pharmacyRepository.save(order);
    }

    public PharmacyOrder updateStatus(String id, PharmacyOrderStatus status) {
        PharmacyOrder order = pharmacyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pharmacy order not found with ID: " + id));
        order.setStatus(status);
        order.setUpdatedAt(ZonedDateTime.now());
        return pharmacyRepository.save(order);
    }

    public Page<PharmacyOrder> getOrders(int page, int size, String sortBy, String status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        if (status != null && !status.isEmpty()) {
            return pharmacyRepository.findByStatus(PharmacyOrderStatus.valueOf(status.toUpperCase()), pageable);
        }
        return pharmacyRepository.findAll(pageable);
    }

    public PharmacyOrder getOrderById(String id) {
        return pharmacyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pharmacy order not found with ID: " + id));
    }
}
