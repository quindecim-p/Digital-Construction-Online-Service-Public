package com.project.Houses.dto.application;

import com.project.Houses.enums.ApplicationStatus;
import lombok.Data;

@Data
public class StatusUpdateDto {
    private ApplicationStatus status;
}