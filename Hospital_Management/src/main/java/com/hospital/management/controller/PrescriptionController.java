package com.hospital.management.controller;

import com.hospital.management.dto.PrescriptionDTO;
import com.hospital.management.model.Prescription;
import com.hospital.management.model.PrescriptionStatus;
import com.hospital.management.service.PrescriptionService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/prescriptions")
public class PrescriptionController {

    private static final Logger logger = LoggerFactory.getLogger(PrescriptionController.class);

    private final PrescriptionService prescriptionService;

    public PrescriptionController(PrescriptionService prescriptionService) {
        this.prescriptionService = prescriptionService;
    }

    /**
     * Get a single prescription by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<Prescription> getPrescription(@PathVariable String id) {
        logger.info("Fetching prescription with ID: {}", id);
        Prescription prescription = prescriptionService.getPrescription(id);
        return ResponseEntity.ok(prescription);
    }

    /**
     * Get all prescriptions with pagination, search, and status filter
     */
    @GetMapping
    public ResponseEntity<Page<Prescription>> getAllPrescriptions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdDate") String sortBy,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(required = false) String status
    ) {
        logger.info("Fetching prescriptions - page: {}, size: {}, sortBy: {}, search: {}, status: {}",
                page, size, sortBy, search, status);
        Page<Prescription> prescriptions = prescriptionService.getAllPrescriptions(page, size, sortBy, search, status);
        return ResponseEntity.ok(prescriptions);
    }

    /**
     * Create a new prescription
     */
    @PostMapping
    public ResponseEntity<Prescription> createPrescription(@Valid @RequestBody PrescriptionDTO prescriptionDTO) {
        logger.info("Creating new prescription for patientId: {}", prescriptionDTO.getPatientId());

        // Convert DTO to Entity
        Prescription prescription = Prescription.builder()
                .patientId(prescriptionDTO.getPatientId())
                .doctorId(prescriptionDTO.getDoctorId())
                .items(prescriptionDTO.getMedicines())  // 🟢 Map medicines → items
                .notes(prescriptionDTO.getNotes())
                .status(PrescriptionStatus.PENDING) // or whatever default
                .build();

        Prescription savedPrescription = prescriptionService.savePrescription(prescription);
        return ResponseEntity.ok(savedPrescription);
    }

    /**
     * Update the status of an existing prescription
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<Prescription> updatePrescriptionStatus(
            @PathVariable String id,
            @RequestParam PrescriptionStatus status
    ) {
        logger.info("Updating status of prescription ID: {} to {}", id, status);
        Prescription updatedPrescription = prescriptionService.updatePrescriptionStatus(id, status);
        return ResponseEntity.ok(updatedPrescription);
    }

    /**
     * Delete a prescription
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deletePrescription(@PathVariable String id) {
        logger.info("Deleting prescription with ID: {}", id);
        prescriptionService.deletePrescription(id);
        return ResponseEntity.ok("Prescription deleted successfully");
    }
}
