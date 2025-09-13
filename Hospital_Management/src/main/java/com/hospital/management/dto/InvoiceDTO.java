package com.hospital.management.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class InvoiceDTO {
    @NotBlank(message = "Patient ID is required")
    private String patientId;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Amount must be greater than zero")
    private BigDecimal amount;

    //@NotBlank(message = "Details are required")
    private String details;

    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String paymentMethod;
    private String receiptNumber;
}
