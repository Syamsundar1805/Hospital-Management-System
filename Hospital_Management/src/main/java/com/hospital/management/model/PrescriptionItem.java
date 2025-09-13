package com.hospital.management.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.math.BigDecimal;
import java.time.ZonedDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PrescriptionItem {
    private String sku;            // inventory SKU
    private String medicineName;
    private String dosage;         // e.g., "5mg"
    private String frequency;      // e.g., "1-0-1"
    private String duration;       // e.g., "15 days"
    private int quantity;          // quantity to dispense
    private BigDecimal unitPrice;  // optional snapshot of price at time of prescription
    private String instructions;
}
