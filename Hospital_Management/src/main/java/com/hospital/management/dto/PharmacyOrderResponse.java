package com.hospital.management.dto;

import com.hospital.management.model.PharmacyOrderStatus;

import lombok.Data;

import java.time.ZonedDateTime;
import java.util.List;


@Data
public class PharmacyOrderResponse {
    private String id;
    private String patientId;
    private List<String> medicines;
    private PharmacyOrderStatus status;
    private ZonedDateTime createdAt;
    private ZonedDateTime updatedAt;
    private String medicineDetails;


    
}