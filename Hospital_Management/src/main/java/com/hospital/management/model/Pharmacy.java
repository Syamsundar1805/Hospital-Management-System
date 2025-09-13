package com.hospital.management.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.event.BeforeSaveCallback;

import java.time.ZonedDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "pharmacies")
public class Pharmacy {
    @Id
    private String id;

    private String name;
    private String email;
    private String contact;
    private String address;
    private String uniqueId;
    private Gender gender;
    private Role role = Role.PHARMACY;
    private String patientId;
    private boolean active = true;
    private ZonedDateTime createdAt;
    private ZonedDateTime updatedAt;

    // Custom logic to update fields before saving
    public Pharmacy preSave() {
        if (this.uniqueId == null || this.uniqueId.isEmpty()) {
            this.uniqueId = UUID.randomUUID().toString();
        }
        if (this.createdAt == null) {
            this.createdAt = ZonedDateTime.now();
        }
        this.updatedAt = ZonedDateTime.now();
        return this;
    }

    // Validation methods
    public boolean isValidEmail() {
        return email != null && email.matches("^[A-Za-z0-9+_.-]+@(.+)$");
    }

    public boolean isValidContact() {
        return contact != null && contact.matches("^\\+?\\d{10,15}$");
    }

    // Inline static callback registration
    public static class PharmacySaveCallback implements BeforeSaveCallback<Pharmacy> {
        @Override
        public Pharmacy onBeforeSave(Pharmacy pharmacy, org.bson.Document document, String collection) {
            return pharmacy.preSave();
        }
    }
}
