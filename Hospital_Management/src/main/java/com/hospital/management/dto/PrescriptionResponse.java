package com.hospital.management.dto;

import lombok.Data;
import java.time.ZonedDateTime;
import java.util.List;

import com.hospital.management.model.PrescriptionItem;

@Data
public class PrescriptionResponse {
    private String id;
    private String patientId;
    private String doctorId;
    private List<PrescriptionItem> medicines;
    private String notes;
    private String status;
    private ZonedDateTime createdDate;
}
