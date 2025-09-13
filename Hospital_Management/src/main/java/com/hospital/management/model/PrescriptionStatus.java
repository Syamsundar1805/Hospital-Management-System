package com.hospital.management.model;

public enum PrescriptionStatus {
    PENDING,      // Initial state when prescription is created
    APPROVED,     // Approved by doctor/pharmacist
    DISPENSED,    // Medicines given to patient
    COMPLETED,    // Entire process completed
    CANCELLED,    // Cancelled by doctor or admin
    INVOICE_GENERATED
}
