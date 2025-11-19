package com.project.Houses.service;

import com.project.Houses.dto.application.ApplicationBuyerDto;
import com.project.Houses.dto.application.ApplicationCreateDto;
import com.project.Houses.enums.ApplicationStatus;
import org.springframework.data.domain.Sort;

import java.util.List;

public interface ApplicationService {
    Long createApplication(Long projectId, ApplicationCreateDto applicationDto);

    List<ApplicationBuyerDto> getMyApplications(String search, ApplicationStatus status, String sortBy, Sort.Direction direction);
    void cancelMyApplication(Long applicationId);
}