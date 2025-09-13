package com.hospital.management.service;

import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.model.Notification;
import com.hospital.management.model.Pharmacy;
import com.hospital.management.model.Role;
import com.hospital.management.model.User;
import com.hospital.management.repository.NotificationRepository;
import com.hospital.management.repository.PharmacyRepository;
import com.hospital.management.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.ZonedDateTime;
import java.util.List;

@Service
public class NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final PharmacyRepository pharmacyRepository;
    private final RedisTemplate<String, Object> redisTemplate;

    public NotificationService(NotificationRepository notificationRepository,
                               UserRepository userRepository,
                               PharmacyRepository pharmacyRepository,
                               RedisTemplate<String, Object> redisTemplate) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.redisTemplate = redisTemplate;
    }

    /**
     * Send a notification to a patient (persist + publish to Redis channel)
     */
    public void notifyPatient(String patientId, String message) {
        saveAndPublishNotification(patientId, message, "PATIENT");
        logger.info("Notification sent to patient: {}", patientId);
    }

    /**
     * Send a notification to a doctor
     */
    public void notifyDoctor(String doctorId, String message) {
        saveAndPublishNotification(doctorId, message, "DOCTOR");
        logger.info("Notification sent to doctor: {}", doctorId);
    }

    /**
     * Send a notification to a pharmacy
     */
    public void notifyPharmacy(String pharmacyId, String message) {
        saveAndPublishNotification(pharmacyId, message, "PHARMACY");
        logger.info("Notification sent to pharmacy: {}", pharmacyId);
    }

    /**
     * Send a notification to all admins
     */
    public void notifyAdmin(String message) {
        List<User> admins = userRepository.findAllByRole(Role.ADMIN);
        admins.forEach(user -> {
            saveAndPublishNotification(user.getId(), message, "ADMIN");
        });
        logger.info("Notification sent to admins (count={}): {}", admins.size(), message);
    }

    /**
     * Send a notification to all pharmacists (useful when a prescription is pushed to pharmacy)
     */
    public void notifyPharmacists(String message) {
        // Notify both User-based pharmacies and Pharmacy collection pharmacies
        notifyPharmaciesFromUser(message);
        notifyPharmaciesFromCollection(message);
        logger.info("Notification sent to all pharmacies: {}", message);
    }

    /**
     * Send notification to pharmacies from User collection
     */
    private void notifyPharmaciesFromUser(String message) {
        List<User> pharms = userRepository.findAllByRole(Role.PHARMACY);
        pharms.forEach(user -> {
            saveAndPublishNotification(user.getId(), message, "PHARMACY");
        });
    }

    /**
     * Send notification to pharmacies from Pharmacy collection
     */
    private void notifyPharmaciesFromCollection(String message) {
        List<Pharmacy> pharms = pharmacyRepository.findAllByRole(Role.PHARMACY);
        pharms.forEach(pharmacy -> {
            saveAndPublishNotification(pharmacy.getId(), message, "PHARMACY");
        });
    }

    /**
     * Generic method to save notification and publish to Redis
     */
    private void saveAndPublishNotification(String userId, String message, String role) {
        Notification notification = Notification.builder()
                .userId(userId)
                .message(message)
                .notificationDateTime(ZonedDateTime.now())
                .read(false)
                .build();
        notificationRepository.save(notification);

        try {
            redisTemplate.convertAndSend("NOTIFICATIONS:" + userId, message);
        } catch (Exception ex) {
            logger.warn("Failed to publish Redis notification for user {} (role: {}): {}", userId, role, ex.getMessage());
        }
    }

    /**
     * Get notifications for the currently authenticated user with optional search
     */
    public Page<Notification> getUserNotifications(int page, int size, String sortBy, String search) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication.getName() == null) {
            throw new ResourceNotFoundException("User is not authenticated");
        }

        String email = authentication.getName();
        
        // Check both User and Pharmacy collections
        User user = userRepository.findByEmail(email).orElse(null);
        Pharmacy pharmacy = pharmacyRepository.findByEmail(email).orElse(null);
        
        if (user == null && pharmacy == null) {
            throw new ResourceNotFoundException("User not found with email: " + email);
        }
        
        String userId = (user != null) ? user.getId() : pharmacy.getId();

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Order.desc(sortBy == null || sortBy.isBlank() ? "notificationDateTime" : sortBy)));
        if (search != null && !search.isEmpty()) {
            return notificationRepository.findByUserIdAndMessageContainingIgnoreCase(userId, search, pageable);
        }
        return notificationRepository.findByUserId(userId, pageable);
    }

    /**
     * Mark a notification as read
     */
    public String markAsRead(String id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + id));
        notification.setRead(true);
        notificationRepository.save(notification);
        logger.info("Notification marked as read: {}", id);
        return "Notification marked as read";
    }

    /**
     * Get unread notification count for current user
     */
    public long getUnreadNotificationCount() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication.getName() == null) {
            return 0;
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        Pharmacy pharmacy = pharmacyRepository.findByEmail(email).orElse(null);
        
        if (user == null && pharmacy == null) {
            return 0;
        }
        
        String userId = (user != null) ? user.getId() : pharmacy.getId();
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    /**
     * Optional listener entry point for Redis messages
     */
    public void handleMessage(String message) {
        logger.debug("Received Redis message: {}", message);
        // Leave room for future processing
    }

    /**
     * Bulk mark notifications as read for a user
     */
    public String markAllAsRead(String userId) {
        List<Notification> unreadNotifications = notificationRepository.findByUserIdAndReadFalse(userId);
        unreadNotifications.forEach(notification -> notification.setRead(true));
        notificationRepository.saveAll(unreadNotifications);
        logger.info("All notifications marked as read for user: {}", userId);
        return "All notifications marked as read";
    }
}