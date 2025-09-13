package com.hospital.management.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.math.BigDecimal;
import java.time.ZonedDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "medicines")
public class Medicine {
    
    @Id
    private String id;

    private String name;
    private String description;
    private int quantity;
    private BigDecimal price;
    private ZonedDateTime manufactureDate;
    private ZonedDateTime expiryDate;
    private String pharmacyId; // To link medicine to a specific pharmacy
    private ZonedDateTime createdAt;
    private ZonedDateTime updatedAt;
}
