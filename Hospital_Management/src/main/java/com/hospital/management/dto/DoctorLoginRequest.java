package com.hospital.management.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;


@Data
public class DoctorLoginRequest {

    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Unique ID is required")
    private String uniqueId;

  
}
