package com.hospital.management.dto;


import com.hospital.management.model.PrescriptionItem;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class PrescriptionDTO {
    @NotBlank(message = "Patient ID is required")
    private String patientId;
    
   
    private String doctorId;

    @NotEmpty(message = "Medicines list cannot be empty")
    private List<PrescriptionItem> medicines;

    @NotBlank(message = "Notes are required")
    private String notes;
}
