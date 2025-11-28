package com.project.Houses.dto.kafka;

import com.project.Houses.enums.ApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ApplicationStatusEvent {
    private Long applicationId;
    private Long buyerId;
    private String projectTitle;
    private ApplicationStatus newStatus;
    private String message;
}