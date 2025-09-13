package com.hospital.management.controller;

import com.hospital.management.dto.PaymentRequest;
import com.hospital.management.service.PaymentService;
import com.razorpay.RazorpayException;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
public class PaymentController {

    private static final Logger logger = LoggerFactory.getLogger(PaymentController.class);

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    /**
     * Create a Razorpay order for a specific invoice.
     * Used when a patient needs to pay for an appointment or pharmacy order.
     */
    @PostMapping("/create-order")
    public ResponseEntity<Map<String, String>> createOrder(@Valid @RequestBody PaymentRequest request) {
        logger.info("Creating payment order for invoice: {}", request.getInvoiceId());
        try {
            Map<String, String> orderResponse = paymentService.createOrder(request.getInvoiceId());
            return ResponseEntity.ok(orderResponse);
        } catch (IllegalStateException e) {
            logger.warn("Invalid invoice status for payment: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (RazorpayException e) {
            logger.error("Razorpay exception while creating order: {}", e.getMessage());
            return ResponseEntity.status(502).body(Map.of("error", "Payment gateway error: " + e.getMessage()));
        } catch (Exception e) {
            logger.error("Unexpected error while creating payment order", e);
            return ResponseEntity.status(500).body(Map.of("error", "Internal server error"));
        }
    }

    /**
     * Verify payment after Razorpay callback.
     */
    @PostMapping("/verify")
    public ResponseEntity<String> verifyPayment(@Valid @RequestBody PaymentRequest request) {
        logger.info("Verifying payment for order: {}", request.getOrderId());
        try {
            String response = paymentService.verifyPayment(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            logger.warn("Payment verification failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Invalid payment details: " + e.getMessage());
        } catch (RuntimeException e) {
            logger.error("Payment verification failed: {}", e.getMessage());
            return ResponseEntity.status(400).body("Payment verification failed: " + e.getMessage());
        }
    }

    /**
     * Manual cancel payment if required by admin (optional feature).
     */
    @PutMapping("/cancel/{invoiceId}")
    public ResponseEntity<String> cancelPayment(@PathVariable String invoiceId) {
        logger.info("Cancelling payment for invoice: {}", invoiceId);
        try {
            String response = paymentService.cancelPayment(invoiceId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.error("Error cancelling payment: {}", e.getMessage());
            return ResponseEntity.status(400).body("Failed to cancel payment: " + e.getMessage());
        }
    }
}
