package com.hospital.management.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum Gender {
    MALE,
    FEMALE,
    OTHER;

    // Used to deserialize JSON string (case-insensitive)
    @JsonCreator
    public static Gender fromValue(String value) {
        if (value == null) {
            throw new IllegalArgumentException("Gender cannot be null");
        }

        try {
            return Gender.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid gender value: " + value);
        }
    }

    // Optional: Used to serialize enum to JSON (ensures uppercase)
    @JsonValue
    public String toValue() {
        return this.name();
    }
}
