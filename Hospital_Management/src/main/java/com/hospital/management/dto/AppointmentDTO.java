package com.hospital.management.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.ZonedDateTime;


@Data
public class AppointmentDTO {

    @NotBlank(message = "Doctor ID is required")
    private String doctorId;

    @NotNull(message = "Appointment date and time is required")
    private ZonedDateTime appointmentDateTime;

    @NotBlank(message = "Purpose is required")
    private String purpose;

    private String doctorName; // Optional, used for display

   
}
