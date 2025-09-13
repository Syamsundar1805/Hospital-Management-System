package com.hospital.management.service;

import com.hospital.management.dto.InvoiceDTO;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.model.Invoice;
import com.hospital.management.model.InvoiceStatus;
import com.hospital.management.model.Notification;
import com.hospital.management.model.Patient;
import com.hospital.management.repository.InvoiceRepository;
import com.hospital.management.repository.NotificationRepository;
import com.hospital.management.repository.PatientRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import jakarta.validation.Valid;
import jakarta.validation.Validator;
import java.time.ZonedDateTime;

@Service
public class InvoiceService {

    private static final Logger logger = LoggerFactory.getLogger(InvoiceService.class);

    private final InvoiceRepository invoiceRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;
    private final Validator validator;
    private final PatientRepository patientRepository;

    public InvoiceService(InvoiceRepository invoiceRepository,
                          NotificationRepository notificationRepository,
                          NotificationService notificationService,
                          Validator validator,
                          PatientRepository patientRepository) {
        this.invoiceRepository = invoiceRepository;
        this.notificationRepository = notificationRepository;
        this.notificationService = notificationService;
        this.validator = validator;
        this.patientRepository = patientRepository;
    }

    /**
     * Create a new invoice (manual or automatic)
     */
    public String createInvoice(@Valid InvoiceDTO dto) {
    	Invoice invoice = Invoice.builder()
    	        .patientId(dto.getPatientId())
    	        .amount(dto.getAmount())
    	        .details(dto.getDetails())
    	        .createdAt(ZonedDateTime.now()) // ✅ Replaced invoiceDate with createdAt
    	        .status(InvoiceStatus.ISSUED)
    	        .razorpayOrderId(dto.getRazorpayOrderId())
    	        .razorpayPaymentId(dto.getRazorpayPaymentId())
    	        .paymentMethod(dto.getPaymentMethod())
    	        .receiptNumber(dto.getReceiptNumber())
    	        .updatedAt(ZonedDateTime.now()) // Track last update time
    	        .build();

        var violations = validator.validate(invoice);
        if (!violations.isEmpty()) {
            throw new jakarta.validation.ConstraintViolationException(violations);
        }

        invoiceRepository.save(invoice);


        invoiceRepository.save(invoice);

        // Notify patient
        Notification notification = Notification.builder()
                .userId(invoice.getPatientId())
                .message("A new invoice has been generated: " + invoice.getDetails())
                .notificationDateTime(ZonedDateTime.now())
                .read(false)
                .build();
        notificationRepository.save(notification);

        notificationService.notifyPatient(invoice.getPatientId(), "New invoice generated");

        logger.info("Invoice created: {}", invoice.getId());
        return "Invoice created successfully";
    }
    /**
     * Fetch invoice by ID
     */
    public Invoice getInvoice(String id) {
        return invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found"));
    }

    /**
     * Fetch invoices for logged-in patient
     */
    public Page<Invoice> getPatientInvoices(int page, int size, String sortBy, String search) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Patient patient = patientRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found for email: " + email));

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));

        if (search != null && !search.isEmpty()) {
            return invoiceRepository.findByPatientIdAndDetailsContainingIgnoreCase(patient.getId(), search, pageable);
        }
        return invoiceRepository.findByPatientId(patient.getId(), pageable);
    }

    /**
     * Fetch all invoices (admin view)
     */
    public Page<Invoice> getAllInvoices(int page, int size, String sortBy, String search, String status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));

        if (status != null && !status.isEmpty()) {
            return invoiceRepository.findByStatus(InvoiceStatus.valueOf(status.toUpperCase()), pageable);
        }
        if (search != null && !search.isEmpty()) {
            return invoiceRepository.findByDetailsContainingIgnoreCase(search, pageable);
        }
        return invoiceRepository.findAll(pageable);
    }

    /**
     * Update invoice status
     */
    public String updateInvoiceStatus(String invoiceId, InvoiceStatus status) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found"));

        invoice.setStatus(status);
        invoiceRepository.save(invoice);

        // Notify patient
        Notification notification = Notification.builder()
                .userId(invoice.getPatientId())
                .message("Invoice status updated to " + status)
                .notificationDateTime(ZonedDateTime.now())
                .read(false)
                .build();
        notificationRepository.save(notification);

        notificationService.notifyPatient(invoice.getPatientId(), "Invoice status updated to " + status);

        logger.info("Invoice status updated: {}", invoiceId);
        return "Invoice status updated successfully";
    }
}
