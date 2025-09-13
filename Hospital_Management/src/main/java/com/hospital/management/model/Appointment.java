package com.hospital.management.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.ZonedDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "appointments")
public class Appointment {
    @Id
    private String id;

    @NotBlank(message = "Patient ID is required")
    @Indexed
    private String patientId;

    @Indexed
    private String doctorId;

    @NotNull(message = "Appointment date and time are required")
    private ZonedDateTime appointmentDateTime;

    // optional end time
    private ZonedDateTime endDateTime;

    @NotBlank(message = "Purpose is required")
    private String purpose;

    @Builder.Default
    private AppointmentStatus status = AppointmentStatus.BOOKED;

    // billing hooks
    @Builder.Default
    private boolean billable = true;

    // invoice created (set when appointment is completed and invoice created)
    private String invoiceId;

    private String notes;
    
    private String patientEmail;

}
