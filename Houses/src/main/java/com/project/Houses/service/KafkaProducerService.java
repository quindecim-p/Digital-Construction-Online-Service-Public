package com.project.Houses.service;

import com.project.Houses.dto.kafka.ApplicationStatusEvent;

public interface KafkaProducerService {
    void sendStatusUpdateEvent(ApplicationStatusEvent event);
}