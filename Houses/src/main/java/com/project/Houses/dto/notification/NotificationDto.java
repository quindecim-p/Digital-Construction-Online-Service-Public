package com.project.Houses.dto.notification;

import com.project.Houses.enums.NotificationType;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class NotificationDto {
    private Long id;
    private String message;
    private boolean isRead;
    private NotificationType type;
    private Long referenceId;
    private LocalDateTime createdAt;
}