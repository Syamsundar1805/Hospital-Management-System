package com.hospital.management.dto;

import lombok.Data;

@Data
public class PharmacyResponse {
    private String id;
    private String name;
    private String contact;   // instead of contactNumber
    private String address;
    private String uniqueId;  // instead of licenseNumber
    private boolean active;
}

