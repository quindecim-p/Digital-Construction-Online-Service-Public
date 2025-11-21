package com.project.Houses.service;

import com.project.Houses.dto.application.ApplicationSellerDto;
import com.project.Houses.dto.stats.SellerStatisticsDto;
import com.project.Houses.enums.ApplicationStatus;
import org.springframework.data.domain.Sort;

import java.util.List;

public interface SellerService {
    List<ApplicationSellerDto> getMyApplications(ApplicationStatus status, Long projectId, String search, String sortBy, Sort.Direction direction);
    void updateApplicationStatus(Long applicationId, ApplicationStatus newStatus);
    SellerStatisticsDto getSellerStatistics();
}