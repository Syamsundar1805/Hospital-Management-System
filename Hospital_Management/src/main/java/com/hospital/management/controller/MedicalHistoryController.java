package com.hospital.management.controller;

import com.hospital.management.model.MedicalHistory;
import com.hospital.management.service.MedicalHistoryService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/medical-history")
public class MedicalHistoryController {

    private static final Logger logger = LoggerFactory.getLogger(MedicalHistoryController.class);

    private final MedicalHistoryService medicalHistoryService;

    public MedicalHistoryController(MedicalHistoryService medicalHistoryService) {
        this.medicalHistoryService = medicalHistoryService;
    }

    // -------------------- Add Medical History --------------------
    /**
     * Add a new medical history record for a patient.
     * Typically used by a doctor or admin after a consultation or procedure.
     */
    @PostMapping
    public ResponseEntity<String> addMedicalHistory(@Valid @RequestBody MedicalHistory medicalHistory) {
        logger.info("Adding new medical history record for patientId: {}", medicalHistory.getPatientId());
        String response = medicalHistoryService.addMedicalHistory(medicalHistory);
        return ResponseEntity.ok(response);
    }

    // -------------------- Get Medical History by ID --------------------
    /**
     * Fetch details of a specific medical history record by its ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<MedicalHistory> getMedicalHistory(@PathVariable String id) {
        logger.info("Fetching medical history record with ID: {}", id);
        return ResponseEntity.ok(medicalHistoryService.getMedicalHistory(id));
    }

    // -------------------- Get Medical History for Logged-in Patient --------------------
    /**
     * Patients can view their own medical history securely using authentication.
     */
    @GetMapping("/my")
    public ResponseEntity<Page<MedicalHistory>> getMyMedicalHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "recordDate") String sortBy) {

        logger.info("Fetching medical history for logged-in patient | page={} | size={}", page, size);
        return ResponseEntity.ok(medicalHistoryService.getPatientMedicalHistory(page, size, sortBy));
    }

    // -------------------- Get Medical History of a Specific Patient (Doctor/Admin) --------------------
    /**
     * Doctors or admins can view the medical history of a particular patient by their ID.
     */
    @GetMapping("/patient/{patientId}")
    public ResponseEntity<Page<MedicalHistory>> getPatientHistory(
            @PathVariable String patientId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "recordDate") String sortBy) {

        logger.info("Fetching medical history for patientId={} | page={} | size={}", patientId, page, size);
        return ResponseEntity.ok(medicalHistoryService.getPatientHistory(patientId, page, size, sortBy));
    }

    // -------------------- Admin/Reporting: Get All Medical History --------------------
    /**
     * Admin or reporting view of all medical history records.
     * Supports optional search by description and pagination.
     */
    @GetMapping
    public ResponseEntity<Page<MedicalHistory>> getAllMedicalHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "recordDate") String sortBy,
            @RequestParam(defaultValue = "") String search) {

        logger.info("Fetching all medical history | page={} | size={} | search={}", page, size, search);
        return ResponseEntity.ok(medicalHistoryService.getAllMedicalHistory(page, size, sortBy, search));
    }
}
