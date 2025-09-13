package com.hospital.management.controller;

import com.hospital.management.model.Notification;
import com.hospital.management.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private static final Logger logger = LoggerFactory.getLogger(NotificationController.class);

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    /**
     * Fetch notifications for the currently logged-in user (Patient, Doctor, Admin, etc.)
     */
    @GetMapping
    public ResponseEntity<Page<Notification>> getUserNotifications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "notificationDateTime") String sortBy,
            @RequestParam(defaultValue = "") String search
    ) {
        logger.info("Fetching notifications | page={}, size={}, sortBy={}, search={}", page, size, sortBy, search);
        Page<Notification> notifications = notificationService.getUserNotifications(page, size, sortBy, search);
        return ResponseEntity.ok(notifications);
    }

    /**
     * Mark a specific notification as read
     */
    @PutMapping("/{id}/read")
    public ResponseEntity<String> markNotificationAsRead(@PathVariable String id) {
        logger.info("Marking notification as read with ID: {}", id);
        String response = notificationService.markAsRead(id);
        return ResponseEntity.ok(response);
    }

    /**
     * Admin-only endpoint to broadcast a notification to all pharmacists
     */
    @PostMapping("/broadcast/pharmacists")
    public ResponseEntity<String> notifyPharmacists(@RequestParam String message) {
        logger.info("Broadcasting notification to all pharmacists: {}", message);
        notificationService.notifyPharmacists(message);
        return ResponseEntity.ok("Notification sent to all pharmacists");
    }

    /**
     * Admin-only endpoint to broadcast a notification to all admins
     */
    @PostMapping("/broadcast/admins")
    public ResponseEntity<String> notifyAdmins(@RequestParam String message) {
        logger.info("Broadcasting notification to all admins: {}", message);
        notificationService.notifyAdmin(message);
        return ResponseEntity.ok("Notification sent to all admins");
    }

    /**
     * Send a notification to a specific doctor
     */
    @PostMapping("/doctor/{doctorId}")
    public ResponseEntity<String> notifyDoctor(
            @PathVariable String doctorId,
            @RequestParam String message
    ) {
        logger.info("Sending notification to doctor {}: {}", doctorId, message);
        notificationService.notifyDoctor(doctorId, message);
        return ResponseEntity.ok("Notification sent to doctor");
    }

    /**
     * Send a notification to a specific patient
     */
    @PostMapping("/patient/{patientId}")
    public ResponseEntity<String> notifyPatient(
            @PathVariable String patientId,
            @RequestParam String message
    ) {
        logger.info("Sending notification to patient {}: {}", patientId, message);
        notificationService.notifyPatient(patientId, message);
        return ResponseEntity.ok("Notification sent to patient");
    }
}
