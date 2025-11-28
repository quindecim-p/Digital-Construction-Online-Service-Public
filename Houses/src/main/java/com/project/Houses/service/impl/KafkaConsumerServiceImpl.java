package com.project.Houses.service.impl;

import com.project.Houses.dto.kafka.ApplicationStatusEvent;
import com.project.Houses.entity.Notification;
import com.project.Houses.entity.User;
import com.project.Houses.enums.NotificationType;
import com.project.Houses.repository.NotificationRepository;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.KafkaConsumerService;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class KafkaConsumerServiceImpl implements KafkaConsumerService {

    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Override
    @KafkaListener(topics = "application-updates", groupId = "houses-group")
    @Transactional
    public void consume(ApplicationStatusEvent event) {
        System.out.println(">>> [Kafka Consumer] Processing event for User ID: " + event.getBuyerId());

        User recipient = userRepository.findById(event.getBuyerId()).orElse(null);
        if (recipient != null) {
            Notification notification = new Notification();
            notification.setRecipient(recipient);
            notification.setMessage(event.getMessage());

            notification.setType(NotificationType.APPLICATION);
            notification.setReferenceId(event.getApplicationId());

            notificationRepository.save(notification);
        }

        String destination = "/topic/notifications/" + event.getBuyerId();
        messagingTemplate.convertAndSend(destination, event);
    }
}