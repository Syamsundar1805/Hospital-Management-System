package com.hospital.management.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;


@Data
public class PharmacyOrderRequest {
    @NotBlank(message = "Patient ID is required")
    private String patientId;

    @NotNull(message = "Medicine list cannot be null")
    private List<String> medicines;

    
    
}
