package com.project.Houses.service;

import com.project.Houses.dto.kafka.ApplicationStatusEvent;

public interface KafkaConsumerService {
    void consume(ApplicationStatusEvent event);
}