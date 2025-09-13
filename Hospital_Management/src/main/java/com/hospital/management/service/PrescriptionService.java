package com.hospital.management.service;

import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.model.Prescription;
import com.hospital.management.model.PrescriptionStatus;
import com.hospital.management.repository.PrescriptionRepository;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

@Service
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;

    public PrescriptionService(PrescriptionRepository prescriptionRepository) {
        this.prescriptionRepository = prescriptionRepository;
    }

    public Prescription getPrescription(String id) {
        return prescriptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found with ID: " + id));
    }

    public Page<Prescription> getAllPrescriptions(int page, int size, String sortBy, String search, String status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));

        if (status != null && !status.isEmpty()) {
            try {
                return prescriptionRepository.findByStatus(PrescriptionStatus.valueOf(status.toUpperCase()), pageable);
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid prescription status: " + status);
            }
        }

        if (search != null && !search.isEmpty()) {
            return prescriptionRepository.findByNotesContainingIgnoreCase(search, pageable);
        }

        return prescriptionRepository.findAll(pageable);
    }

    public Prescription updatePrescriptionStatus(String id, PrescriptionStatus newStatus) {
        Prescription prescription = getPrescription(id);
        prescription.setStatus(newStatus);
        return prescriptionRepository.save(prescription);
    }

    public Prescription savePrescription(Prescription prescription) {
        prescription.setStatus(PrescriptionStatus.PENDING);
        return prescriptionRepository.save(prescription);
    }

    public void deletePrescription(String id) {
        Prescription prescription = getPrescription(id);
        prescriptionRepository.delete(prescription);
    }
}
