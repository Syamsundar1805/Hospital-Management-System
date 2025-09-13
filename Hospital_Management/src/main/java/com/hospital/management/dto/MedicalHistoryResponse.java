package com.hospital.management.dto;

import lombok.Data;
import java.time.ZonedDateTime;

@Data
public class MedicalHistoryResponse {
    private String id;
    private String patientId;
    private String doctorId;
    private String diagnosis;
    private String treatmentPlan;
    private String notes;
    private ZonedDateTime createdDate;
}
