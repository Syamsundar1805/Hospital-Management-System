package com.hospital.management.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.ZonedDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "pharmacy_orders")
public class PharmacyOrder {
    @Id
    private String id;
    private String prescriptionId;
    private String patientId;
    private List<PharmacyOrderLine> lines;
    private PharmacyOrderStatus status;
    private ZonedDateTime createdAt;
    private ZonedDateTime updatedAt;	
	private List<String> medicines;

	
}

