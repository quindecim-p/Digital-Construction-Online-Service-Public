package com.project.Houses.service.impl;

import com.project.Houses.dto.kafka.ApplicationStatusEvent;
import com.project.Houses.service.KafkaProducerService;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Service;

import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
public class KafkaProducerServiceImpl implements KafkaProducerService {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Override
    public void sendStatusUpdateEvent(ApplicationStatusEvent event) {
        String topic = "application-updates";

        System.out.println(">>> [KAFKA PRODUCER] 1. Пытаюсь отправить сообщение: " + event);

        // Отправляем и ждем подтверждения (асинхронно)
        CompletableFuture<SendResult<String, Object>> future = kafkaTemplate.send(topic, event);

        future.whenComplete((result, ex) -> {
            if (ex == null) {
                System.out.println(">>> [KAFKA PRODUCER] 2. УСПЕХ! Сообщение принято брокером.");
                System.out.println(">>> Topic: " + result.getRecordMetadata().topic());
                System.out.println(">>> Partition: " + result.getRecordMetadata().partition());
                System.out.println(">>> Offset: " + result.getRecordMetadata().offset());
            } else {
                System.err.println(">>> [KAFKA PRODUCER] ОШИБКА! Не удалось отправить сообщение: " + ex.getMessage());
            }
        });
    }
}