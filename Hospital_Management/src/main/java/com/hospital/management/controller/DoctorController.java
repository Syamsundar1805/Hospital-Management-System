package com.hospital.management.controller;

import com.hospital.management.dto.PrescriptionDTO;
import com.hospital.management.model.Appointment;
import com.hospital.management.model.Doctor;
import com.hospital.management.model.MedicalHistory;
import com.hospital.management.model.Patient;
import com.hospital.management.service.DoctorService;
import com.hospital.management.service.MedicalHistoryService;
import jakarta.validation.Valid;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/doctor")
public class DoctorController {

    private static final Logger logger = LoggerFactory.getLogger(DoctorController.class);

    private final DoctorService doctorService;
    private final MedicalHistoryService medicalHistoryService;

    public DoctorController(DoctorService doctorService, MedicalHistoryService medicalHistoryService) {
        this.doctorService = doctorService;
        this.medicalHistoryService = medicalHistoryService;
    }

    @GetMapping("/profile")
    public ResponseEntity<Doctor> getProfile() {
        logger.info("Fetching doctor profile");
        Doctor doctor = doctorService.getCurrentDoctor();
        return ResponseEntity.ok(doctor);
    }

    @PutMapping("/profile")
    public ResponseEntity<String> updateProfile(@Valid @RequestBody Doctor doctor) {
        logger.info("Updating doctor profile for ID: {}", doctor.getId());
        String response = doctorService.updateProfile(doctor);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/availability")
    public ResponseEntity<String> setAvailability(@RequestBody String schedule) {
        logger.info("Setting doctor availability");
        String response = doctorService.setAvailability(schedule);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/appointments")
    public ResponseEntity<Page<Appointment>> getAppointments(@RequestParam(defaultValue = "0") int page,
                                                            @RequestParam(defaultValue = "10") int size,
                                                            @RequestParam(defaultValue = "appointmentDateTime") String sortBy,
                                                            @RequestParam(defaultValue = "") String search,
                                                            @RequestParam(defaultValue = "") String status) {
        logger.info("Fetching appointments for doctor with pagination: page={}, size={}, sortBy={}, search={}, status={}", page, size, sortBy, search, status);
        Page<Appointment> appointments = doctorService.getAppointments(page, size, sortBy, search, status);
        return ResponseEntity.ok(appointments);
    }

    @PutMapping("/appointment/{id}/accept")
    public ResponseEntity<String> acceptAppointment(@PathVariable String id) {
        logger.info("Accepting appointment ID: {}", id);
        String response = doctorService.acceptAppointment(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/appointment/{id}/reject")
    public ResponseEntity<String> rejectAppointment(@PathVariable String id) {
        logger.info("Rejecting appointment ID: {}", id);
        String response = doctorService.rejectAppointment(id);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/prescription")
    public ResponseEntity<String> addPrescription(@Valid @RequestBody PrescriptionDTO dto) {
        try {
            logger.info("Adding prescription for patient ID: {}", dto.getPatientId());
            String response = doctorService.addPrescription(dto);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("❌ Error while adding prescription", e);
            return ResponseEntity.status(500).body("Error while adding prescription: " + e.getMessage());
        }
    }


    @PostMapping("/medical-history")
    public ResponseEntity<String> addMedicalHistory(@Valid @RequestBody MedicalHistory medicalHistory) {
        logger.info("Adding medical history for patient ID: {}", medicalHistory.getPatientId());
        String response = medicalHistoryService.addMedicalHistory(medicalHistory);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/patient/{patientId}/history")
    public ResponseEntity<Page<MedicalHistory>> getPatientHistory(@PathVariable String patientId,
                                                                 @RequestParam(defaultValue = "0") int page,
                                                                 @RequestParam(defaultValue = "10") int size,
                                                                 @RequestParam(defaultValue = "recordDate") String sortBy) {
        logger.info("Fetching medical history for patient ID: {} with pagination: page={}, size={}, sortBy={}", patientId, page, size, sortBy);
        Page<MedicalHistory> history = medicalHistoryService.getPatientHistory(patientId, page, size, sortBy);
        return ResponseEntity.ok(history);
    }
    
    
    @GetMapping("/all")
    public ResponseEntity<List<Doctor>> getAllDoctors() {
        logger.info("Fetching all doctors");
        List<Doctor> doctors = doctorService.getAllDoctors();
        return ResponseEntity.ok(doctors);
    }
    
    @GetMapping("/patients/search")
    public ResponseEntity<?> searchPatients(@RequestParam String term) {
        try {
            List<Patient> results = doctorService.searchPatients(term);
            return ResponseEntity.ok(results);
        } catch (Exception e) {
            logger.error("Error searching patients", e);
            return ResponseEntity.status(500).body("Error searching patients: " + e.getMessage());
        }
    }
    
    @GetMapping("{id}")
    public ResponseEntity<?> getDoctorsById(@PathVariable String id) {
    	
    	Doctor doctorById = doctorService.getDoctorById(id);
    	
    	return new ResponseEntity<>(doctorById,HttpStatus.OK);
       
    }
    
    @GetMapping("/patients")
    public ResponseEntity<List<Patient>> getAllPatients() {
        logger.info("Fetching all patients assigned to current doctor");
        List<Patient> patients = doctorService.getAllPatientsForCurrentDoctor();
        return ResponseEntity.ok(patients);
    }


}