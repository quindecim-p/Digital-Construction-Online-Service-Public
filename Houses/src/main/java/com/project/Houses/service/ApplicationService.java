package com.project.Houses.service;

import com.project.Houses.dto.application.ApplicationCreateDto;

public interface ApplicationService {
    Long createApplication(Long projectId, ApplicationCreateDto applicationDto);
}