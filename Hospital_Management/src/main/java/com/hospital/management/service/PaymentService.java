package com.hospital.management.service;

import com.hospital.management.dto.PaymentRequest;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.model.Invoice;
import com.hospital.management.model.InvoiceStatus;
import com.hospital.management.repository.InvoiceRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import jakarta.validation.Validator;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.ZonedDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentService.class);

    private final RazorpayClient razorpayClient;
    private final InvoiceRepository invoiceRepository;
    private final NotificationService notificationService;
    private final Validator validator;

    @Value("${razorpay.key_id}")
    private String razorpayKeyId;

    @Value("${razorpay.key_secret}")
    private String razorpayKeySecret;

    public PaymentService(
            RazorpayClient razorpayClient,
            InvoiceRepository invoiceRepository,
            NotificationService notificationService,
            Validator validator
    ) {
        this.razorpayClient = razorpayClient;
        this.invoiceRepository = invoiceRepository;
        this.notificationService = notificationService;
        this.validator = validator;
    }

    /**
     * Create a Razorpay order for the invoice.
     */
    public Map<String, String> createOrder(String invoiceId) throws RazorpayException {
        if (invoiceId == null || invoiceId.isBlank()) {
            throw new IllegalArgumentException("Invoice ID must not be null or empty");
        }

        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found for id: " + invoiceId));

        if (invoice.getStatus() != InvoiceStatus.ISSUED) {
            throw new IllegalStateException("Invoice must be in ISSUED status to create payment order");
        }

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", invoice.getAmount().multiply(new java.math.BigDecimal(100)).intValue()); // Convert to paise
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", "receipt_" + invoiceId);

        Order order = razorpayClient.orders.create(orderRequest);

        invoice.setRazorpayOrderId(order.get("id"));
        invoiceRepository.save(invoice);

        Map<String, String> response = new HashMap<>();
        response.put("orderId", order.get("id"));
        response.put("amount", String.valueOf(invoice.getAmount().multiply(new java.math.BigDecimal(100)).intValue()));
        response.put("currency", "INR");
        response.put("invoiceId", invoiceId);
        response.put("razorpayKey", razorpayKeyId);
        return response;
    }


    /**
     * Verify payment and update invoice status to PAID.
     */
    public String verifyPayment(PaymentRequest paymentRequest) {
        try {
            var violations = validator.validate(paymentRequest);
            if (!violations.isEmpty()) {
                throw new jakarta.validation.ConstraintViolationException(violations);
            }

            Invoice invoice = invoiceRepository.findById(paymentRequest.getInvoiceId())
                    .orElseThrow(() -> new ResourceNotFoundException("Invoice not found"));

            if (!invoice.getRazorpayOrderId().equals(paymentRequest.getOrderId())) {
                throw new IllegalArgumentException("Order ID mismatch for invoice");
            }

            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", paymentRequest.getOrderId());
            options.put("razorpay_payment_id", paymentRequest.getPaymentId());
            options.put("razorpay_signature", paymentRequest.getSignature());

            // Verify Razorpay signature
            Utils.verifyPaymentSignature(options, razorpayKeySecret);

            // Update invoice
            invoice.setStatus(InvoiceStatus.PAID);
            invoice.setRazorpayPaymentId(paymentRequest.getPaymentId());
            invoice.setPaymentDate(ZonedDateTime.now());
            invoiceRepository.save(invoice);

            // Notifications
            notificationService.notifyPatient(invoice.getPatientId(),
                    "Payment successful for invoice: " + invoice.getId() + ". Amount: ₹" + invoice.getAmount());

            notificationService.notifyAdmin("Payment received for invoice: " + invoice.getId() + " Amount: ₹" + invoice.getAmount());

            logger.info("Payment verified and invoice updated: {}", invoice.getId());
            return "Payment verified successfully. Invoice marked as PAID.";
        } catch (Exception e) {
            logger.error("Error verifying payment for invoice {}: {}", paymentRequest.getInvoiceId(), e.getMessage());
            throw new RuntimeException("Payment verification failed: " + e.getMessage());
        }
    }

    /**
     * Cancel a payment and mark the invoice as CANCELLED.
     */
    public String cancelPayment(String invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found"));

        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new IllegalStateException("Cannot cancel a PAID invoice");
        }

        invoice.setStatus(InvoiceStatus.CANCELLED);
        invoiceRepository.save(invoice);

        notificationService.notifyPatient(invoice.getPatientId(), "Your invoice " + invoice.getId() + " has been cancelled by admin.");
        notificationService.notifyAdmin("Invoice " + invoice.getId() + " cancelled successfully.");

        logger.info("Invoice cancelled successfully: {}", invoiceId);
        return "Invoice cancelled successfully.";
    }
}
