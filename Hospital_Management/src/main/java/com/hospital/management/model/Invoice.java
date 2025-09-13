package com.hospital.management.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.math.BigDecimal;
import java.time.ZonedDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "invoices")
public class Invoice {
    @Id
    private String id;

    @Indexed
    private String patientId;
    
    @Field("invoiceDate") // Optional if the Mongo field name differs
    private ZonedDateTime invoiceDate;


    
    private String appointmentId;     // optional
    private String pharmacyOrderId;   // optional

    private List<InvoiceLine> lines;

    private BigDecimal subtotal;
    private BigDecimal tax;
    private BigDecimal discount;
    private BigDecimal total;

    private BigDecimal amount;

    private InvoiceStatus status;

    private ZonedDateTime createdAt;
    private ZonedDateTime updatedAt;
    
    private ZonedDateTime paymentDate;
    
    
    
    private String details;
    
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String paymentMethod;
    private String receiptNumber;
}
