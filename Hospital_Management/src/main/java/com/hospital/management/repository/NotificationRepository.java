package com.hospital.management.repository;

import com.hospital.management.model.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.time.ZonedDateTime;
import java.util.List;

public interface NotificationRepository extends MongoRepository<Notification, String> {

    Page<Notification> findByUserId(String userId, Pageable pageable);

    Page<Notification> findByUserIdAndMessageContainingIgnoreCase(String userId, String search, Pageable pageable);

    Page<Notification> findByUserIdAndRead(String userId, boolean read, Pageable pageable);

    List<Notification> findByUserIdAndReadFalse(String userId); // ✅ Only once

    Page<Notification> findByNotificationDateTimeBetween(ZonedDateTime start, ZonedDateTime end, Pageable pageable);

    long countByUserIdAndReadFalse(String userId);

    Page<Notification> findByUserIdIn(List<String> userIds, Pageable pageable);

    long countByUserIdInAndReadFalse(List<String> userIds);

    @Query("{'userId': ?0, 'read': false}")
    List<Notification> findUnreadByUserId(String userId);

    @Query("{'userId': ?0}")
    Page<Notification> findRecentByUserId(String userId, Pageable pageable); // fixed: removed 'limit' param (handled by Pageable)

    Page<Notification> findAllByOrderByNotificationDateTimeDesc(Pageable pageable);

    Page<Notification> findByRead(boolean read, Pageable pageable);

    long countByUserId(String userId);

    long countByUserIdAndRead(String userId, boolean read);

    long countByNotificationDateTimeBetweenAndReadFalse(ZonedDateTime start, ZonedDateTime end);

    @Query("{'userId': {'$in': ?0}, 'message': {'$regex': ?1, '$options': 'i'}}")
    Page<Notification> findByUserIdInAndMessageContainingIgnoreCase(List<String> userIds, String search, Pageable pageable);

    long deleteByNotificationDateTimeBeforeAndRead(ZonedDateTime cutoffDate, boolean read);

    // ❌ Removed: Page<Notification> findByDeletedFalse(Pageable pageable); → invalid unless field added

    Page<Notification> findByUserIdAndNotificationDateTimeAfter(String userId, ZonedDateTime afterDate, Pageable pageable);
}
