package com.hospital.management.controller;

import com.hospital.management.dto.AppointmentDTO;
import com.hospital.management.dto.PatientDashboardDTO;
import com.hospital.management.model.*;
import com.hospital.management.service.InvoiceService;
import com.hospital.management.service.MedicalHistoryService;
import com.hospital.management.service.PatientService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/patient")
public class PatientController {

    private static final Logger logger = LoggerFactory.getLogger(PatientController.class);

    private final PatientService patientService;
    private final MedicalHistoryService medicalHistoryService;
    private final InvoiceService invoiceService;

    public PatientController(
            PatientService patientService,
            MedicalHistoryService medicalHistoryService,
            InvoiceService invoiceService
    ) {
        this.patientService = patientService;
        this.medicalHistoryService = medicalHistoryService;
        this.invoiceService = invoiceService;
    }

    // ==============================
    // PROFILE
    // ==============================
    @GetMapping("/profile")
    public ResponseEntity<Patient> getProfile() {
        logger.info("Fetching patient profile");
        return ResponseEntity.ok(patientService.getCurrentPatient());
    }

    @PutMapping("/profile")
    public ResponseEntity<String> updateProfile(@Valid @RequestBody Patient patient) {
        logger.info("Updating patient profile for ID: {}", patient.getId());
        return ResponseEntity.ok(patientService.updateProfile(patient));
    }

    // ==============================
    // DASHBOARD
    // ==============================
    @GetMapping("/dashboard")
    public ResponseEntity<PatientDashboardDTO> getDashboard() {
        logger.info("Fetching dashboard summary for patient");
        return ResponseEntity.ok(patientService.getDashboard());
    }

    // ==============================
    // APPOINTMENTS
    // ==============================
    @PostMapping("/appointment/book")
    public ResponseEntity<String> bookAppointment(@Valid @RequestBody AppointmentDTO dto) {
        logger.info("Booking appointment at: {}", dto.getAppointmentDateTime());
        return ResponseEntity.ok(patientService.bookAppointment(dto));
    }

    @PutMapping("/appointment/{id}/cancel")
    public ResponseEntity<String> cancelAppointment(@PathVariable String id) {
        logger.info("Cancelling appointment with ID: {}", id);
        return ResponseEntity.ok(patientService.cancelAppointment(id));
    }

    @PutMapping("/appointment/{id}/reschedule")
    public ResponseEntity<String> rescheduleAppointment(@PathVariable String id,
                                                        @Valid @RequestBody AppointmentDTO dto) {
        logger.info("Rescheduling appointment with ID: {}", id);
        return ResponseEntity.ok(patientService.rescheduleAppointment(id, dto));
    }

    @GetMapping("/appointments")
    public ResponseEntity<Page<Appointment>> getAppointments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "appointmentDateTime") String sortBy,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String status
    ) {
        logger.info("Fetching appointments for patient with filters | page={}, size={}, sortBy={}, search={}, status={}",
                page, size, sortBy, search, status);
        return ResponseEntity.ok(patientService.getAppointments(page, size, sortBy, search, status));
    }

    // ==============================
    // PRESCRIPTIONS
    // ==============================
    @GetMapping("/prescriptions")
    public ResponseEntity<Page<Prescription>> getPrescriptions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdDate") String sortBy
    ) {
        logger.info("Fetching prescriptions with pagination");
        return ResponseEntity.ok(patientService.getPrescriptions(page, size, sortBy));
    }

    // ==============================
    // MEDICAL HISTORY
    // ==============================
    @GetMapping("/medical-history")
    public ResponseEntity<Page<MedicalHistory>> getMedicalHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "recordDate") String sortBy
    ) {
        logger.info("Fetching medical history for patient with pagination");
        return ResponseEntity.ok(patientService.getMedicalHistory(page, size, sortBy));
    }

    // ==============================
    // INVOICES / BILLING
    // ==============================
    @GetMapping("/invoices")
    public ResponseEntity<Page<Invoice>> getInvoices(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "invoiceDate") String sortBy,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String status
    ) {
        logger.info("Fetching invoices for patient | page={}, size={}, sortBy={}, search={}, status={}",
                page, size, sortBy, search, status);
        return ResponseEntity.ok(invoiceService.getPatientInvoices(page, size, sortBy, search));
    }
}
