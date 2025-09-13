package com.hospital.management.service;

import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.model.MedicalHistory;
import com.hospital.management.model.Notification;
import com.hospital.management.model.Patient;
import com.hospital.management.repository.MedicalHistoryRepository;
import com.hospital.management.repository.NotificationRepository;
import com.hospital.management.repository.PatientRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import jakarta.validation.Valid;
import jakarta.validation.Validator;
import java.time.ZonedDateTime;

@Service
public class MedicalHistoryService {

    private static final Logger logger = LoggerFactory.getLogger(MedicalHistoryService.class);

    private final MedicalHistoryRepository medicalHistoryRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;
    private final PatientRepository patientRepository;
    private final Validator validator;

    public MedicalHistoryService(MedicalHistoryRepository medicalHistoryRepository,
                                 NotificationRepository notificationRepository,
                                 NotificationService notificationService,
                                 PatientRepository patientRepository,
                                 Validator validator) {
        this.medicalHistoryRepository = medicalHistoryRepository;
        this.notificationRepository = notificationRepository;
        this.notificationService = notificationService;
        this.patientRepository = patientRepository;
        this.validator = validator;
    }

    /**
     * Add a medical history record for a patient.
     * Validates the record and ensures the patient exists.
     */
    public String addMedicalHistory(@Valid MedicalHistory medicalHistory) {
        // Ensure patient exists
        String patientId = medicalHistory.getPatientId();
        if (patientId == null || patientId.isBlank()) {
            throw new IllegalArgumentException("patientId is required");
        }
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + patientId));

        // Set record date and validate
        medicalHistory.setRecordDate(ZonedDateTime.now());
        var violations = validator.validate(medicalHistory);
        if (!violations.isEmpty()) {
            throw new jakarta.validation.ConstraintViolationException(violations);
        }

        MedicalHistory saved = medicalHistoryRepository.save(medicalHistory);

        // Persist notification and publish
        Notification notification = Notification.builder()
                .userId(patient.getId())
                .message("New medical history record added: " + saved.getId())
                .notificationDateTime(ZonedDateTime.now())
                .read(false)
                .build();
        notificationRepository.save(notification);

        notificationService.notifyPatient(patient.getId(), "New medical history record added");

        logger.info("Medical history added for patient {}: {}", patient.getId(), saved.getId());
        return "Medical history added successfully";
    }

    /**
     * Get a single medical history record by id
     */
    public MedicalHistory getMedicalHistory(String id) {
        return medicalHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medical history not found with id: " + id));
    }

    /**
     * Get medical history for the currently authenticated patient.
     */
    public Page<MedicalHistory> getPatientMedicalHistory(int page, int size, String sortBy) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication.getName() == null) {
            throw new ResourceNotFoundException("User is not authenticated");
        }

        String email = authentication.getName();
        String patientId = patientRepository.findByEmail(email)
                .map(Patient::getId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found for email: " + email));

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Order.desc(sortBy == null || sortBy.isBlank() ? "recordDate" : sortBy)));
        return medicalHistoryRepository.findByPatientId(patientId, pageable);
    }

    /**
     * Admin / doctor view: get medical history of a specific patient (by id)
     */
    public Page<MedicalHistory> getPatientHistory(String patientId, int page, int size, String sortBy) {
        // ensure patient exists (helps avoid mistakes)
        patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + patientId));

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Order.desc(sortBy == null || sortBy.isBlank() ? "recordDate" : sortBy)));
        return medicalHistoryRepository.findByPatientId(patientId, pageable);
    }

    /**
     * Admin / reporting: get all medical history records with optional search on description
     */
    public Page<MedicalHistory> getAllMedicalHistory(int page, int size, String sortBy, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Order.desc(sortBy == null || sortBy.isBlank() ? "recordDate" : sortBy)));
        if (search != null && !search.isEmpty()) {
            return medicalHistoryRepository.findByDescriptionContainingIgnoreCase(search, pageable);
        }
        return medicalHistoryRepository.findAll(pageable);
    }
}
