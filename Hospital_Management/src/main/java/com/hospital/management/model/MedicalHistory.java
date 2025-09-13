package com.hospital.management.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import com.fasterxml.jackson.annotation.JsonFormat;

import jakarta.validation.constraints.NotBlank;
import java.time.ZonedDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "medical_history")
public class MedicalHistory {
    @Id
    private String id;

    @NotBlank(message = "Patient ID is required")
    @Indexed
    private String patientId;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd['T'HH:mm:ssXXX]")
    private ZonedDateTime recordDate;


    //@NotBlank(message = "Description is required")
    private String description;

    private List<String> relatedPrescriptionIds;

    private String notes;
}