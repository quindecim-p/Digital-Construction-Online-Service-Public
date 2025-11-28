package com.project.Houses.controller;

import com.project.Houses.dto.notification.NotificationDto;
import com.project.Houses.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<NotificationDto>> getMyNotifications() {
        return ResponseEntity.ok(notificationService.getMyNotifications());
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Long> getUnreadCount() {
        return ResponseEntity.ok(notificationService.getUnreadCount());
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markOneRead(@PathVariable Long id) {
        notificationService.markOneAsRead(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/mark-read")
    public ResponseEntity<Void> markAsRead() {
        notificationService.markAllAsRead();
        return ResponseEntity.ok().build();
    }
}