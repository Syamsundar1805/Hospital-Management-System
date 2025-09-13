package com.hospital.management.repository;

import com.hospital.management.model.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PaymentRepository extends MongoRepository<Payment, String> {
    Page<Payment> findByInvoiceId(String invoiceId, Pageable pageable);

    List<Payment> findByInvoiceId(String invoiceId);

    long countByInvoiceId(String invoiceId);
}
