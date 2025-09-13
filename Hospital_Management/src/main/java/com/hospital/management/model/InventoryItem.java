package com.hospital.management.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "pharmacy_inventory")
public class InventoryItem {
    @Id
    private String id;

    @Indexed(unique=true)
    private String sku;      // e.g., "AMLO-5-001"
    private String name;
    private String batchNo;
    private LocalDate expiry;
    private int stock;
    private BigDecimal mrp;
    private BigDecimal sellPrice;
    private boolean active = true;
}
