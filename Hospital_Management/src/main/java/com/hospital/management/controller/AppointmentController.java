package com.hospital.management.controller;

import com.hospital.management.dto.AppointmentDTO;
import com.hospital.management.model.Appointment;
import com.hospital.management.service.AppointmentService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.ZonedDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private static final Logger logger = LoggerFactory.getLogger(AppointmentController.class);

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    // -------------------- Book an appointment --------------------
    @PostMapping("/book")
    public ResponseEntity<Appointment> bookAppointment(@Valid @RequestBody AppointmentDTO appointmentDTO,
                                                       @RequestParam String patientEmail) {
        logger.info("Booking appointment for patient email: {} with doctorId: {}", 
                    patientEmail, appointmentDTO.getDoctorId());
        Appointment bookedAppointment = appointmentService.bookAppointment(appointmentDTO, patientEmail);
        return ResponseEntity.ok(bookedAppointment);
    }

    // -------------------- Get appointment by ID --------------------
    @GetMapping("/{id}")
    public ResponseEntity<Appointment> getAppointment(@PathVariable String id) {
        logger.info("Fetching appointment details for ID: {}", id);
        Appointment appointment = appointmentService.getAppointment(id);
        return ResponseEntity.ok(appointment);
    }
    
    @GetMapping("/patient/email/{email}")
    public ResponseEntity<List<Appointment>> getAppointmentsForPatientByEmail(@PathVariable String email) {
        logger.info("Fetching all appointments for patient email: {}", email);
        List<Appointment> appointments = appointmentService.getAppointmentsForPatientEmail(email);
        return ResponseEntity.ok(appointments);
    }


    // -------------------- Get all appointments with filters --------------------
    @GetMapping
    public ResponseEntity<Page<Appointment>> getAllAppointments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "appointmentDateTime") String sortBy,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String status) {

        logger.info("Fetching appointments | page={}, size={}, sortBy={}, search={}, status={}",
                page, size, sortBy, search, status);

        Page<Appointment> appointments = appointmentService.getAllAppointments(page, size, sortBy, search, status);
        return ResponseEntity.ok(appointments);
    }

    // -------------------- Get appointments for a specific doctor --------------------
    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Appointment>> getAppointmentsForDoctor(@PathVariable String doctorId) {
        logger.info("Fetching all appointments for doctorId: {}", doctorId);
        List<Appointment> appointments = appointmentService.getAppointmentsForDoctor(doctorId);
        return ResponseEntity.ok(appointments);
    }

    // -------------------- Get appointments for a specific patient --------------------
    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Appointment>> getAppointmentsForPatient(@PathVariable String patientId) {
        logger.info("Fetching all appointments for patientId: {}", patientId);
        List<Appointment> appointments = appointmentService.getAppointmentsForPatient(patientId);
        return ResponseEntity.ok(appointments);
    }

    // -------------------- Cancel an appointment --------------------
    @PutMapping("/{id}/cancel")
    public ResponseEntity<Appointment> cancelAppointment(@PathVariable String id) {
        logger.info("Cancelling appointment with ID: {}", id);
        Appointment cancelledAppointment = appointmentService.cancelAppointment(id);
        return ResponseEntity.ok(cancelledAppointment);
    }

    // -------------------- Reschedule an appointment --------------------
    @PutMapping("/{id}/reschedule")
    public ResponseEntity<Appointment> rescheduleAppointment(
            @PathVariable String id,
            @RequestParam ZonedDateTime newDateTime) {
        logger.info("Rescheduling appointment ID: {} to new date/time: {}", id, newDateTime);
        Appointment rescheduledAppointment = appointmentService.rescheduleAppointment(id, newDateTime);
        return ResponseEntity.ok(rescheduledAppointment);
    }
}
