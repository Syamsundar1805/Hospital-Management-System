package com.hospital.management.controller;

import com.hospital.management.dto.PharmacyOrderRequest;
import com.hospital.management.dto.PharmacyOrderResponse;
import com.hospital.management.model.PharmacyOrder;
import com.hospital.management.model.PharmacyOrderStatus;
import com.hospital.management.service.PharmacyService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pharmacy-orders")
public class PharmacyOrderController {

    private static final Logger logger = LoggerFactory.getLogger(PharmacyOrderController.class);

    private final PharmacyService pharmacyService;

    public PharmacyOrderController(PharmacyService pharmacyService) {
        this.pharmacyService = pharmacyService;
    }

    /**
     * Create a new pharmacy order using PharmacyOrderRequest DTO
     */
    @PostMapping
    public ResponseEntity<PharmacyOrderResponse> createOrder(@Valid @RequestBody PharmacyOrderRequest request) {
        logger.info("Creating new pharmacy order for patientId: {}", request.getPatientId());

        // Convert DTO to entity
        PharmacyOrder order = new PharmacyOrder();
        order.setPatientId(request.getPatientId());
        order.setMedicines(request.getMedicines());

        PharmacyOrder savedOrder = pharmacyService.createOrder(order);

        // Convert entity to response DTO
        PharmacyOrderResponse response = new PharmacyOrderResponse();
        response.setId(savedOrder.getId());
        response.setPatientId(savedOrder.getPatientId());
        response.setMedicines(savedOrder.getMedicines());
        response.setStatus(savedOrder.getStatus());
        response.setCreatedAt(savedOrder.getCreatedAt());
        response.setUpdatedAt(savedOrder.getUpdatedAt());

        return ResponseEntity.ok(response);
    }

    /**
     * Update the status of an existing pharmacy order
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<PharmacyOrder> updateOrderStatus(
            @PathVariable String id,
            @RequestParam PharmacyOrderStatus status
    ) {
        logger.info("Updating status of pharmacy order ID: {} to {}", id, status);
        PharmacyOrder updatedOrder = pharmacyService.updateStatus(id, status);
        return ResponseEntity.ok(updatedOrder);
    }

    /**
     * Fetch all pharmacy orders with pagination and optional status filter
     */
    @GetMapping
    public ResponseEntity<Page<PharmacyOrder>> getOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(required = false) String status
    ) {
        logger.info("Fetching pharmacy orders - page: {}, size: {}, sortBy: {}, status: {}", 
                    page, size, sortBy, status);
        Page<PharmacyOrder> orders = pharmacyService.getOrders(page, size, sortBy, status);
        return ResponseEntity.ok(orders);
    }
}
