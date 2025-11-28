package com.project.Houses.service.impl;

import com.project.Houses.dto.notification.NotificationDto;
import com.project.Houses.entity.Notification;
import com.project.Houses.entity.User;
import com.project.Houses.repository.NotificationRepository;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.NotificationService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional(readOnly = true)
    public List<NotificationDto> getMyNotifications() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        var notifications = notificationRepository.findAllByRecipientIdOrderByCreatedAtDesc(user.getId());

        return notifications.stream()
                .map(n -> modelMapper.map(n, NotificationDto.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public long getUnreadCount() {
        return notificationRepository.countByRecipientIdAndIsReadFalse(getCurrentUser().getId());
    }

    @Override
    @Transactional
    public void markOneAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new EntityNotFoundException("Уведомление не найдено"));

        if (!notification.getRecipient().getId().equals(getCurrentUser().getId())) {
            throw new AccessDeniedException("Нельзя трогать чужие уведомления");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void markAllAsRead() {
        notificationRepository.markAllAsRead(getCurrentUser());
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("User not found"));
    }
}