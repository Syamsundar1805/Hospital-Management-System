package com.hospital.management.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.time.ZonedDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "prescriptions")
public class Prescription {
    @Id
    private String id;

    
    @Indexed
    private String doctorId;

    @NotBlank(message = "Patient ID is required")
    @Indexed
    private String patientId;

    // optional appointment link
    private String appointmentId;

    @NotEmpty(message = "Items cannot be empty")
    private List<PrescriptionItem> items;

    private String notes;

    // order created in pharmacy
    private String pharmacyOrderId;

    @Builder.Default
    private ZonedDateTime createdDate = ZonedDateTime.now();

    @Builder.Default
    private ZonedDateTime updatedDate = ZonedDateTime.now();
    
    private PrescriptionStatus status;
    
    
}
