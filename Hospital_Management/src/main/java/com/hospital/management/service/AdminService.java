package com.hospital.management.service;

import com.hospital.management.exception.DuplicateResourceException;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.model.*;
import com.hospital.management.repository.*;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.DateUtil;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Valid;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.*;
import java.util.List;
import java.util.UUID;

@Service
public class AdminService {

    private static final Logger logger = LoggerFactory.getLogger(AdminService.class);

    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final InvoiceRepository invoiceRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;
    private final PharmacyRepository pharmacyRepository;
    private final MedicineRepository medicineRepository;

    public AdminService(DoctorRepository doctorRepository,
                        PatientRepository patientRepository,
                        AppointmentRepository appointmentRepository,
                        InvoiceRepository invoiceRepository,
                        NotificationRepository notificationRepository,
                        NotificationService notificationService,
                        PharmacyRepository pharmacyRepository,
                        MedicineRepository medicineRepository) {
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.invoiceRepository = invoiceRepository;
        this.notificationRepository = notificationRepository;
        this.notificationService = notificationService;
        this.pharmacyRepository = pharmacyRepository;
        this.medicineRepository = medicineRepository;
    }

    // ---------------- Doctor Management ----------------
    public String createDoctor(@Valid Doctor doctor) {
        if (doctorRepository.findByEmail(doctor.getEmail()).isPresent()
                || doctorRepository.findByContact(doctor.getContact()).isPresent()
                || doctorRepository.findByUniqueId(doctor.getUniqueId()).isPresent()) {
            throw new DuplicateResourceException("Email, contact, or unique ID already exists");
        }

        doctor.setUniqueId(UUID.randomUUID().toString());
        doctor.setRole(Role.DOCTOR);
        doctor.setActive(true);
        doctor.setCreatedAt(ZonedDateTime.now());
        doctor.setUpdatedAt(ZonedDateTime.now());
        doctorRepository.save(doctor);

        saveNotification(doctor.getId(), "Doctor account created: " + doctor.getEmail());

        logger.info("Doctor created: {}", doctor.getId());
        return "Doctor created successfully. Unique ID: " + doctor.getUniqueId();
    }

    public String deleteDoctor(String id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        doctorRepository.delete(doctor);

        saveNotification(id, "Doctor account deleted");

        logger.info("Doctor deleted: {}", id);
        return "Doctor deleted successfully";
    }

    public Page<Doctor> getDoctors(int page, int size, String sortBy, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        if (search != null && !search.isBlank()) {
            return doctorRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search, pageable);
        }
        return doctorRepository.findAll(pageable);
    }

    public String updateDoctor(String id, @Valid Doctor updatedDoctor) {
        Doctor existingDoctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));

        doctorRepository.findByEmail(updatedDoctor.getEmail())
                .filter(d -> !d.getId().equals(id))
                .ifPresent(d -> { throw new DuplicateResourceException("Email already exists"); });

        doctorRepository.findByContact(updatedDoctor.getContact())
                .filter(d -> !d.getId().equals(id))
                .ifPresent(d -> { throw new DuplicateResourceException("Contact already exists"); });

        existingDoctor.setName(updatedDoctor.getName());
        existingDoctor.setEmail(updatedDoctor.getEmail());
        existingDoctor.setContact(updatedDoctor.getContact());
        existingDoctor.setSpecialization(updatedDoctor.getSpecialization());
        existingDoctor.setGender(updatedDoctor.getGender());
        existingDoctor.setActive(updatedDoctor.isActive());
        existingDoctor.setUpdatedAt(ZonedDateTime.now());

        doctorRepository.save(existingDoctor);

        saveNotification(existingDoctor.getId(), "Doctor profile updated: " + existingDoctor.getEmail());

        logger.info("Doctor updated: {}", id);
        return "Doctor updated successfully";
    }

    // ---------------- Patient Management ----------------
    public Page<Patient> getPatients(int page, int size, String sortBy, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        if (search != null && !search.isBlank()) {
            return patientRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search, pageable);
        }
        return patientRepository.findAll(pageable);
    }

    public String deletePatient(String id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
        patientRepository.delete(patient);

        saveNotification(id, "Patient account deleted");

        logger.info("Patient deleted: {}", id);
        return "Patient deleted successfully";
    }
    
    public String updatePatient(String id, @Valid Patient updatedPatient) {
        Patient existingPatient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));

        // Check duplicate email
        patientRepository.findByEmail(updatedPatient.getEmail())
                .filter(p -> !p.getId().equals(id))
                .ifPresent(p -> {
                    throw new DuplicateResourceException("Email already exists");
                });

        // Check duplicate contact
        patientRepository.findByContact(updatedPatient.getContact())
                .filter(p -> !p.getId().equals(id))
                .ifPresent(p -> {
                    throw new DuplicateResourceException("Contact already exists");
                });

        // Update fields
        existingPatient.setName(updatedPatient.getName());
        existingPatient.setEmail(updatedPatient.getEmail());
        existingPatient.setContact(updatedPatient.getContact());
        existingPatient.setDob(updatedPatient.getDob());
        existingPatient.setGender(updatedPatient.getGender());
        existingPatient.setEmergencyContactName(updatedPatient.getEmergencyContactName());
        existingPatient.setEmergencyContactPhone(updatedPatient.getEmergencyContactPhone());
        existingPatient.setActive(updatedPatient.isActive());
        existingPatient.setUpdatedAt(ZonedDateTime.now());

        patientRepository.save(existingPatient);

        saveNotification(existingPatient.getId(), "Patient profile updated: " + existingPatient.getEmail());

        logger.info("Patient updated: {}", id);
        return "Patient updated successfully";
    }


    // ---------------- Pharmacy Management ----------------
    public String createPharmacy(@Valid Pharmacy pharmacy) {
        if (pharmacyRepository.findByEmail(pharmacy.getEmail()).isPresent()
                || pharmacyRepository.findByContact(pharmacy.getContact()).isPresent()
                || pharmacyRepository.findByUniqueId(pharmacy.getUniqueId()).isPresent()) {
            throw new DuplicateResourceException("Email, contact, or unique ID already exists");
        }

        pharmacy.setUniqueId(UUID.randomUUID().toString());
        pharmacy.setRole(Role.PHARMACY);
        pharmacy.setActive(true);
        pharmacy.setCreatedAt(ZonedDateTime.now());
        pharmacy.setUpdatedAt(ZonedDateTime.now());
        pharmacyRepository.save(pharmacy);

        saveNotification(pharmacy.getId(), "Pharmacy account created: " + pharmacy.getEmail());

        logger.info("Pharmacy created: {}", pharmacy.getId());
        return "Pharmacy created successfully. Unique ID: " + pharmacy.getUniqueId();
    }

    public String deletePharmacy(String id) {
        Pharmacy pharmacy = pharmacyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pharmacy not found"));
        pharmacyRepository.delete(pharmacy);

        saveNotification(id, "Pharmacy account deleted");

        logger.info("Pharmacy deleted: {}", id);
        return "Pharmacy deleted successfully";
    }

    public Page<Pharmacy> getPharmacies(int page, int size, String sortBy, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        if (search != null && !search.isBlank()) {
            return pharmacyRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search, pageable);
        }
        return pharmacyRepository.findAll(pageable);
    }

    public String updatePharmacy(String id, @Valid Pharmacy updatedPharmacy) {
        Pharmacy existingPharmacy = pharmacyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pharmacy not found with id: " + id));

        pharmacyRepository.findByEmail(updatedPharmacy.getEmail())
                .filter(p -> !p.getId().equals(id))
                .ifPresent(p -> { throw new DuplicateResourceException("Email already exists"); });

        pharmacyRepository.findByContact(updatedPharmacy.getContact())
                .filter(p -> !p.getId().equals(id))
                .ifPresent(p -> { throw new DuplicateResourceException("Contact already exists"); });

        existingPharmacy.setName(updatedPharmacy.getName());
        existingPharmacy.setEmail(updatedPharmacy.getEmail());
        existingPharmacy.setContact(updatedPharmacy.getContact());
        existingPharmacy.setGender(updatedPharmacy.getGender());
        existingPharmacy.setActive(updatedPharmacy.isActive());
        existingPharmacy.setUpdatedAt(ZonedDateTime.now());

        pharmacyRepository.save(existingPharmacy);

        saveNotification(existingPharmacy.getId(), "Pharmacy profile updated: " + existingPharmacy.getEmail());

        logger.info("Pharmacy updated: {}", id);
        return "Pharmacy updated successfully";
    }

    // ---------------- Appointment Management ----------------
    public String assignAppointment(String id, String doctorId) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        if (appointmentRepository.existsByDoctorIdAndAppointmentDateTime(doctorId, appointment.getAppointmentDateTime())) {
            throw new DuplicateResourceException("Doctor already has an appointment at this time");
        }

        appointment.setDoctorId(doctorId);
        appointment.setStatus(AppointmentStatus.PENDING);
        appointmentRepository.save(appointment);

        saveNotification(doctorId, "New appointment assigned: " + id);
        notificationService.notifyDoctor(doctorId, "New appointment assigned");

        logger.info("Appointment {} assigned to doctor {}", id, doctorId);
        return "Appointment assigned successfully";
    }

    public String cancelAppointment(String id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);

        saveNotification(appointment.getPatientId(), "Appointment cancelled by admin: " + id);
        notificationService.notifyPatient(appointment.getPatientId(), "Appointment cancelled by admin");

        logger.info("Appointment cancelled by admin: {}", id);
        return "Appointment cancelled successfully";
    }

    public Page<Appointment> getAppointments(int page, int size, String sortBy, String search, String status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        if (status != null && !status.isBlank()) {
            return appointmentRepository.findByStatus(AppointmentStatus.valueOf(status.toUpperCase()), pageable);
        }
        if (search != null && !search.isBlank()) {
            return appointmentRepository.findByPurposeContainingIgnoreCase(search, pageable);
        }
        return appointmentRepository.findAll(pageable);
    }

    // ---------------- Billing Management ----------------
    public Invoice generateInvoice(String patientId, String doctorId, BigDecimal amount, String details) {
        Invoice invoice = Invoice.builder()
                .patientId(patientId)
                .status(InvoiceStatus.ISSUED)
                .total(amount)
                .amount(BigDecimal.ZERO)
                .createdAt(ZonedDateTime.now())
                .updatedAt(ZonedDateTime.now())
                .build();
        return invoiceRepository.save(invoice);
    }

    public List<Invoice> getAllInvoices() {
        return invoiceRepository.findAll();
    }

    public Invoice markInvoicePaid(String invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found"));
        invoice.setStatus(InvoiceStatus.PAID);
        return invoiceRepository.save(invoice);
    }

    // ---------------- Pharmacy Medicine Management ----------------
    public String addMedicine(Medicine medicine) {
        medicine.setCreatedAt(ZonedDateTime.now());
        medicine.setUpdatedAt(ZonedDateTime.now());
        medicineRepository.save(medicine);
        return "Medicine added successfully";
    }

    public List<Medicine> getAllMedicines() {
        return medicineRepository.findAll();
    }

    public String deleteMedicine(String medicineId) {
        medicineRepository.deleteById(medicineId);
        return "Medicine deleted successfully";
    }

    // ---------------- Excel Import ----------------
    public String importFromExcel(MultipartFile file, String type) {
        if (!file.getOriginalFilename().endsWith(".xlsx")) {
            throw new IllegalArgumentException("Invalid file format. Only .xlsx files are supported.");
        }

        try (XSSFWorkbook workbook = new XSSFWorkbook(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);
            if (sheet.getPhysicalNumberOfRows() <= 1) {
                throw new IllegalArgumentException("Excel file is empty or has no data rows.");
            }

            for (int i = 1; i < sheet.getPhysicalNumberOfRows(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;

                try {
                    if ("doctors".equalsIgnoreCase(type)) {
                        Doctor doctor = Doctor.builder()
                                .name(getStringCellValue(row, 0))
                                .specialization(getStringCellValue(row, 1))
                                .contact(getStringCellValue(row, 2))
                                .email(getStringCellValue(row, 3))
                                .gender(Gender.valueOf(getStringCellValue(row, 4).toUpperCase()))
                                .uniqueId(UUID.randomUUID().toString())
                                .role(Role.DOCTOR)
                                .active(true)
                                .createdAt(ZonedDateTime.now())
                                .updatedAt(ZonedDateTime.now())
                                .build();
                        createDoctor(doctor);

                    } else if ("patients".equalsIgnoreCase(type)) {
                        Patient patient = Patient.builder()
                                .name(getStringCellValue(row, 0))
                                .dob(convertExcelDateToLocalDate(getCellValue(row, 1)))
                                .contact(getStringCellValue(row, 2))
                                .email(getStringCellValue(row, 3))
                                .gender(Gender.valueOf(getStringCellValue(row, 4).toUpperCase()))
                                .emergencyContactName(getStringCellValue(row, 5))
                                .emergencyContactPhone(getStringCellValue(row, 6))
                                .role(Role.PATIENT)
                                .active(true)
                                .createdAt(ZonedDateTime.now())
                                .updatedAt(ZonedDateTime.now())
                                .build();
                        patientRepository.save(patient);

                    } else if ("pharmacies".equalsIgnoreCase(type)) {
                        Pharmacy pharmacy = Pharmacy.builder()
                                .name(getStringCellValue(row, 0))
                                .contact(getStringCellValue(row, 1))
                                .email(getStringCellValue(row, 2))
                                .gender(Gender.valueOf(getStringCellValue(row, 3).toUpperCase()))
                                .uniqueId(UUID.randomUUID().toString())
                                .role(Role.PHARMACY)
                                .active(true)
                                .createdAt(ZonedDateTime.now())
                                .updatedAt(ZonedDateTime.now())
                                .build();
                        createPharmacy(pharmacy);

                    } else if ("invoices".equalsIgnoreCase(type)) {
                        Invoice invoice = Invoice.builder()
                                .patientId(getStringCellValue(row, 0))
                                .createdAt(convertExcelDateToZonedDateTime(getCellValue(row, 2)))
                                .total(getBigDecimalCellValue(row, 3))
                                .status(InvoiceStatus.valueOf(getStringCellValue(row, 4).toUpperCase()))
                                .updatedAt(ZonedDateTime.now())
                                .build();
                        invoiceRepository.save(invoice);
                    }
                } catch (Exception e) {
                    logger.error("Error processing row {} for type {}: {}", i, type, e.getMessage());
                    continue;
                }
            }
            logger.info("Imported {} from Excel", type);
            return "Imported successfully";
        } catch (IOException e) {
            logger.error("Error importing from Excel: {}", e.getMessage());
            throw new RuntimeException("Failed to import from Excel", e);
        }
    }

    // ---------------- Helper Methods ----------------
    private String getStringCellValue(Row row, int cellIndex) {
        Cell cell = row.getCell(cellIndex);
        if (cell == null) return "";
        return switch (cell.getCellType()) {
            case STRING -> cell.getStringCellValue().trim();
            case NUMERIC -> String.valueOf(cell.getNumericCellValue());
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            default -> "";
        };
    }

    private Cell getCellValue(Row row, int cellIndex) {
        Cell cell = row.getCell(cellIndex);
        if (cell == null) {
            throw new IllegalArgumentException("Cell at index " + cellIndex + " is null");
        }
        return cell;
    }

    private LocalDate convertExcelDateToLocalDate(Cell cell) {
        if (!DateUtil.isCellDateFormatted(cell)) {
            throw new IllegalArgumentException("Invalid date format at cell");
        }
        return DateUtil.getJavaDate(cell.getNumericCellValue())
                .toInstant()
                .atZone(ZoneId.systemDefault())
                .toLocalDate();
    }

    private ZonedDateTime convertExcelDateToZonedDateTime(Cell cell) {
        if (!DateUtil.isCellDateFormatted(cell)) {
            throw new IllegalArgumentException("Invalid date format at cell");
        }
        return DateUtil.getJavaDate(cell.getNumericCellValue())
                .toInstant()
                .atZone(ZoneId.systemDefault());
    }

    private BigDecimal getBigDecimalCellValue(Row row, int cellIndex) {
        Cell cell = row.getCell(cellIndex);
        if (cell == null || cell.getCellType() != CellType.NUMERIC) {
            throw new IllegalArgumentException("Invalid numeric value at cell index " + cellIndex);
        }
        return BigDecimal.valueOf(cell.getNumericCellValue());
    }

    private void saveNotification(String userId, String message) {
        Notification notification = Notification.builder()
                .userId(userId)
                .message(message)
                .notificationDateTime(ZonedDateTime.now())
                .read(false)
                .build();
        notificationRepository.save(notification);
    }
    
    
}