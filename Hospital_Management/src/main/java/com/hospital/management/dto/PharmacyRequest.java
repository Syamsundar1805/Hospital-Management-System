package com.hospital.management.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PharmacyRequest {

    @NotBlank(message = "Pharmacy name is required")
    @Size(max = 100, message = "Pharmacy name must be less than 100 characters")
    private String name;

    @NotBlank(message = "Contact number is required")
    private String contactNumber;

    @NotBlank(message = "Address is required")
    private String address;

    @NotBlank(message = "License number is required")
    private String licenseNumber;
}
