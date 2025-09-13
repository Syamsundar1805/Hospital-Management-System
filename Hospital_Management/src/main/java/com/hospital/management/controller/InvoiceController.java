package com.hospital.management.controller;

import com.hospital.management.dto.InvoiceDTO;
import com.hospital.management.model.Invoice;
import com.hospital.management.model.InvoiceStatus;
import com.hospital.management.service.InvoiceService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/invoice")
public class InvoiceController {

    private static final Logger logger = LoggerFactory.getLogger(InvoiceController.class);

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    /**
     * ✅ Create a new invoice (Admin or auto-generated for prescriptions/pharmacy orders)
     */
    @PostMapping
    public ResponseEntity<String> createInvoice(@Valid @RequestBody InvoiceDTO dto) {
        logger.info("Creating new invoice for patient ID: {}", dto.getPatientId());
        String response = invoiceService.createInvoice(dto);
        return ResponseEntity.ok(response);
    }

    /**
     * ✅ Fetch invoice by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<Invoice> getInvoice(@PathVariable String id) {
        logger.info("Fetching invoice ID: {}", id);
        return ResponseEntity.ok(invoiceService.getInvoice(id));
    }

    /**
     * ✅ Fetch invoices for the logged-in patient
     */
    @GetMapping("/my")
    public ResponseEntity<Page<Invoice>> getMyInvoices(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "") String search) {

        logger.info("Fetching invoices for logged-in patient | page={} | size={} | search={}", page, size, search);
        return ResponseEntity.ok(invoiceService.getPatientInvoices(page, size, sortBy, search));
    }

    /**
     * ✅ Fetch all invoices (Admin view) with pagination, search, and status filter
     */
    @GetMapping
    public ResponseEntity<Page<Invoice>> getAllInvoices(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String status) {

        logger.info("Fetching all invoices for Admin | page={} | size={} | search={} | status={}", page, size, search, status);
        return ResponseEntity.ok(invoiceService.getAllInvoices(page, size, sortBy, search, status));
    }

    /**
     * ✅ Update invoice status (Admin or billing desk)
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<String> updateInvoiceStatus(@PathVariable String id, @RequestParam String status) {
        logger.info("Updating invoice status for ID: {} to {}", id, status);
        String response = invoiceService.updateInvoiceStatus(id, InvoiceStatus.valueOf(status.toUpperCase()));
        return ResponseEntity.ok(response);
    }
}
