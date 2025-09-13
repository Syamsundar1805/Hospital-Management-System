package com.hospital.management.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdatePharmacyOrderStatusDTO {
    @NotBlank(message = "Order ID is required")
    private String orderId;

    @NotBlank(message = "New status is required")
    private String newStatus; // APPROVED, DISPENSED, CANCELLED
}

