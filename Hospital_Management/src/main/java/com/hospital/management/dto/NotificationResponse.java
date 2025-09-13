package com.hospital.management.dto;

import lombok.Data;
import java.time.ZonedDateTime;

@Data
public class NotificationResponse {
    private String id;
    private String userId;
    private String message;
    private ZonedDateTime notificationDateTime;
    private boolean read;
}
