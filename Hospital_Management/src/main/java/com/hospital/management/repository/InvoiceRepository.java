package com.hospital.management.repository;

import com.hospital.management.model.Invoice;
import com.hospital.management.model.InvoiceStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends MongoRepository<Invoice, String> {
    Page<Invoice> findByPatientId(String patientId, Pageable pageable);
    Page<Invoice> findByStatus(InvoiceStatus status, Pageable pageable);
    Page<Invoice> findByInvoiceDateBetween(ZonedDateTime start, ZonedDateTime end, Pageable pageable);
    Page<Invoice> findByPharmacyOrderId(String pharmacyOrderId, Pageable pageable);
    List<Invoice> findByPatientIdAndStatus(String patientId, InvoiceStatus status);
    Optional<Invoice> findByRazorpayOrderId(String razorpayOrderId);
    Optional<Invoice> findByRazorpayPaymentId(String razorpayPaymentId);
    long countByPatientId(String patientId);
    long countByPatientIdAndStatus(String patientId, InvoiceStatus status);
    long countByStatus(InvoiceStatus status);
    Page<Invoice> findByPatientIdAndDetailsContainingIgnoreCase(String patientId, String details, Pageable pageable);
    Page<Invoice> findByDetailsContainingIgnoreCase(String details, Pageable pageable);
   
}