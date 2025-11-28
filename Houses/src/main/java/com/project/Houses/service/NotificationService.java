package com.project.Houses.service;

import com.project.Houses.dto.notification.NotificationDto;
import java.util.List;

public interface NotificationService {
    List<NotificationDto> getMyNotifications();
    long getUnreadCount();
    void markOneAsRead(Long notificationId);
    void markAllAsRead();
}