package com.hospital.management.model;

import lombok.*;
import lombok.experimental.SuperBuilder;


import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.util.List;

@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Document(collection = "patients")
public class Patient extends User {
    private LocalDate dob;
    private Gender gender;
    private List<String> medicalHistoryIds;
    private String emergencyContactName;
    private String emergencyContactPhone;
    
    private String assignedDoctorId;
}