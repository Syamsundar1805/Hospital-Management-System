package com.hospital.management.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PaymentRequest {
    
    private String invoiceId;
  
    private String orderId;
   
    private String paymentId;
    
    private String signature;
}