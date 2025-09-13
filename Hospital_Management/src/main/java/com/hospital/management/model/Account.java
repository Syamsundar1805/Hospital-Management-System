package com.hospital.management.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.ZonedDateTime;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "accounts")
public class Account {
    @Id
    private String id;

    @Indexed(unique = true)
    private String email;

    private String passwordHash;

    private Set<Role> roles;

    private boolean active = true;

    private String linkedPatientId;
    private String linkedDoctorId;
    private String linkedPharmacistId;

    private ZonedDateTime createdAt;
    private ZonedDateTime updatedAt;
}
