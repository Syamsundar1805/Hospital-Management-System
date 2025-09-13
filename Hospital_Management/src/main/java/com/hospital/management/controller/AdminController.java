package com.hospital.management.controller;

import com.hospital.management.dto.CreatePharmacyRequest;
import com.hospital.management.dto.InvoiceDTO;
import com.hospital.management.dto.PharmacyLoginRequest;
import com.hospital.management.dto.TokenResponse;
import com.hospital.management.model.Appointment;
import com.hospital.management.model.Doctor;
import com.hospital.management.model.Invoice;
import com.hospital.management.model.InvoiceStatus;
import com.hospital.management.model.Medicine;
import com.hospital.management.model.Patient;
import com.hospital.management.model.Pharmacy;
import com.hospital.management.service.AdminService;
import com.hospital.management.service.AuthService;
import com.hospital.management.service.InvoiceService;
import com.hospital.management.service.NotificationService;
import com.hospital.management.service.ReportService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.Authentication;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private static final Logger logger = LoggerFactory.getLogger(AdminController.class);

    private final AdminService adminService;
    private final AuthService authService;
    private final ReportService reportService;
    private final InvoiceService invoiceService;
    private final NotificationService notificationService;

    public AdminController(AdminService adminService,
                           AuthService authService,
                           ReportService reportService,
                           InvoiceService invoiceService,
                           NotificationService notificationService) {
        this.adminService = adminService;
        this.authService = authService;
        this.reportService = reportService;
        this.invoiceService = invoiceService;
        this.notificationService = notificationService;
    }

    // ---------------------------
    // Profile
    // ---------------------------
    @GetMapping("/profile")
    public ResponseEntity<String> getProfile(Authentication authentication) {
        logger.info("Fetching admin profile for user: {}", authentication == null ? "anonymous" : authentication.getName());
        String username = (authentication == null) ? "anonymous" : authentication.getName();
        return ResponseEntity.ok(username);
    }

    // ---------------------------
    // Doctor management
    // ---------------------------
    @PostMapping("/doctor/create")
    public ResponseEntity<String> createDoctor(@Valid @RequestBody Doctor doctor) {
        logger.info("Creating doctor with email: {}", doctor.getEmail());
        String response = adminService.createDoctor(doctor);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/doctor/{id}")
    public ResponseEntity<String> deleteDoctor(@PathVariable String id) {
        logger.info("Deleting doctor ID: {}", id);
        String response = adminService.deleteDoctor(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/doctors")
    public ResponseEntity<Page<Doctor>> getDoctors(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "") String search) {
        logger.info("Fetching doctors with pagination: page={}, size={}, sortBy={}, search={}", page, size, sortBy, search);
        Page<Doctor> doctors = adminService.getDoctors(page, size, sortBy, search);
        return ResponseEntity.ok(doctors);
    }

    @GetMapping("/specializations")
    public ResponseEntity<List<String>> getSpecializations() {
        // Static list for UI; you may want to move to DB later
        return ResponseEntity.ok(Arrays.asList(
                "Cardiology",
                "Neurology",
                "Orthopedics",
                "Dermatology",
                "Pediatrics",
                "General Medicine",
                "ENT",
                "Oncology",
                "Endocrinology"
        ));
    }

    @PutMapping("/doctor/{id}")
    public ResponseEntity<String> updateDoctor(
            @PathVariable String id,
            @Valid @RequestBody Doctor doctor) {
        logger.info("Updating doctor ID: {}", id);
        String response = adminService.updateDoctor(id, doctor);
        return ResponseEntity.ok(response);
    }

    // ---------------------------
    // Patient management
    // ---------------------------
    @GetMapping("/patients")
    public ResponseEntity<Page<Patient>> getPatients(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "") String search) {
        logger.info("Fetching patients with pagination: page={}, size={}, sortBy={}, search={}", page, size, sortBy, search);
        Page<Patient> patients = adminService.getPatients(page, size, sortBy, search);
        return ResponseEntity.ok(patients);
    }

    @DeleteMapping("/patient/{id}")
    public ResponseEntity<String> deletePatient(@PathVariable String id) {
        logger.info("Deleting patient ID: {}", id);
        String response = adminService.deletePatient(id);
        return ResponseEntity.ok(response);
    }
    
    @PutMapping("/patient/{id}")
    public ResponseEntity<String> updatePatient(
            @PathVariable String id,
            @Valid @RequestBody Patient patient) {
        logger.info("Updating patient ID: {}", id);
        String response = adminService.updatePatient(id, patient);
        return ResponseEntity.ok(response);
    }



    // ---------------------------
    // Pharmacy management
    // ---------------------------
    @PostMapping("/pharmacy/create-by-admin")
    public ResponseEntity<String> createPharmacyByAdmin(@Valid @RequestBody CreatePharmacyRequest request) {
        logger.info("Creating pharmacy with email: {}", request.getEmail());
        String response = authService.createPharmacyByAdmin(request);
        notificationService.notifyPharmacy(request.getUniqueId(), "Your pharmacy account has been created by admin.");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/pharmacy/login")
    public ResponseEntity<TokenResponse> loginPharmacy(@Valid @RequestBody PharmacyLoginRequest request) {
        logger.info("Pharmacy login attempt for email: {}", request.getEmail());
        TokenResponse response = authService.loginPharmacy(request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/pharmacy/{id}")
    public ResponseEntity<String> deletePharmacy(@PathVariable String id) {
        logger.info("Deleting pharmacy ID: {}", id);
        String response = adminService.deletePharmacy(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/pharmacies")
    public ResponseEntity<Page<Pharmacy>> getPharmacies(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "") String search) {
        logger.info("Fetching pharmacies with pagination: page={}, size={}, sortBy={}, search={}", page, size, sortBy, search);
        Page<Pharmacy> pharmacies = adminService.getPharmacies(page, size, sortBy, search);
        return ResponseEntity.ok(pharmacies);
    }

    @PutMapping("/pharmacy/{id}")
    public ResponseEntity<String> updatePharmacy(
            @PathVariable String id,
            @Valid @RequestBody Pharmacy pharmacy) {
        logger.info("Updating pharmacy ID: {}", id);
        String response = adminService.updatePharmacy(id, pharmacy);
        return ResponseEntity.ok(response);
    }

    // ---------------------------
    // Appointment management
    // ---------------------------
    @PutMapping("/appointment/{id}/assign")
    public ResponseEntity<String> assignAppointment(@PathVariable String id, @RequestParam String doctorId) {
        logger.info("Assigning appointment ID: {} to doctor ID: {}", id, doctorId);
        String response = adminService.assignAppointment(id, doctorId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/appointment/{id}/cancel")
    public ResponseEntity<String> cancelAppointment(@PathVariable String id) {
        logger.info("Cancelling appointment ID: {}", id);
        String response = adminService.cancelAppointment(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/appointments")
    public ResponseEntity<Page<Appointment>> getAppointments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "appointmentDateTime") String sortBy,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String status) {
        logger.info("Fetching all appointments with pagination: page={}, size={}, sortBy={}, search={}, status={}", page, size, sortBy, search, status);
        Page<Appointment> appointments = adminService.getAppointments(page, size, sortBy, search, status);
        return ResponseEntity.ok(appointments);
    }

    // ---------------------------
    // Invoicing / Billing (Admin)
    // ---------------------------
    @PostMapping("/invoice/create")
    public ResponseEntity<String> createInvoice(@Valid @RequestBody InvoiceDTO invoiceDTO) {
        logger.info("Creating invoice for patient ID: {}", invoiceDTO.getPatientId());
        String response = invoiceService.createInvoice(invoiceDTO);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/invoices")
    public ResponseEntity<Page<Invoice>> getInvoices(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String status) {
        logger.info("Fetching all invoices with pagination: page={}, size={}, sortBy={}, search={}, status={}", page, size, sortBy, search, status);
        Page<Invoice> invoices = invoiceService.getAllInvoices(page, size, sortBy, search, status);
        return ResponseEntity.ok(invoices);
    }

    @PutMapping("/invoice/{id}/status")
    public ResponseEntity<String> updateInvoiceStatus(@PathVariable String id, @RequestParam String status) {
        logger.info("Updating invoice status for ID: {} to {}", id, status);
        InvoiceStatus invoiceStatus = InvoiceStatus.valueOf(status.toUpperCase());
        String response = invoiceService.updateInvoiceStatus(id, invoiceStatus);
        return ResponseEntity.ok(response);
    }

    // ---------------------------
    // Medicine Management
    // ---------------------------
    @PostMapping("/medicine/create")
    public ResponseEntity<String> createMedicine(@Valid @RequestBody Medicine medicine) {
        logger.info("Creating medicine: {}", medicine.getName());
        String response = adminService.addMedicine(medicine);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/medicines")
    public ResponseEntity<List<Medicine>> getMedicines() {
        logger.info("Fetching all medicines");
        List<Medicine> medicines = adminService.getAllMedicines();
        return ResponseEntity.ok(medicines);
    }

    @DeleteMapping("/medicine/{id}")
    public ResponseEntity<String> deleteMedicine(@PathVariable String id) {
        logger.info("Deleting medicine ID: {}", id);
        String response = adminService.deleteMedicine(id);
        return ResponseEntity.ok(response);
    }

    // ---------------------------
    // Reports
    // ---------------------------
    @GetMapping("/reports/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        logger.info("Fetching hospital stats");
        Map<String, Object> stats = reportService.getStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/reports/excel")
    public ResponseEntity<byte[]> generateExcelReport() {
        logger.info("Generating Excel report");
        byte[] report = reportService.generateExcelReport();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=hospital_report.xlsx")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(report);
    }

    @GetMapping("/reports/doctors")
    public ResponseEntity<?> getDoctorStats() {
        logger.info("Fetching doctor stats");
        return ResponseEntity.ok(reportService.getDoctorStats());
    }

    @GetMapping("/reports/departments")
    public ResponseEntity<?> getDepartmentStats() {
        logger.info("Fetching department stats");
        return ResponseEntity.ok(reportService.getDepartmentStats());
    }

    @GetMapping("/reports/pdf")
    public ResponseEntity<byte[]> generatePdfReport() {
        logger.info("Generating PDF report");
        byte[] report = reportService.generatePdfReport();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=hospital_report.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(report);
    }

    // ---------------------------
    // Excel Import utilities (doctors / patients / pharmacies / invoices)
    // ---------------------------
    @PostMapping("/import/doctors")
    public ResponseEntity<String> importDoctors(@RequestParam MultipartFile file) {
        logger.info("Importing doctors from Excel");
        String response = adminService.importFromExcel(file, "doctors");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/import/patients")
    public ResponseEntity<String> importPatients(@RequestParam MultipartFile file) {
        logger.info("Importing patients from Excel");
        String response = adminService.importFromExcel(file, "patients");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/import/pharmacies")
    public ResponseEntity<String> importPharmacies(@RequestParam MultipartFile file) {
        logger.info("Importing pharmacies from Excel");
        String response = adminService.importFromExcel(file, "pharmacies");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/import/invoices")
    public ResponseEntity<String> importInvoices(@RequestParam MultipartFile file) {
        logger.info("Importing invoices from Excel");
        String response = adminService.importFromExcel(file, "invoices");
        return ResponseEntity.ok(response);
    }
}