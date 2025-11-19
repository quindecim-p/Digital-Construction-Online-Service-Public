package com.project.Houses.service;

import com.project.Houses.dto.report.ReportCreateDto;
import com.project.Houses.dto.report.ReportDto;
import com.project.Houses.enums.ReportStatus;
import java.util.List;

public interface ReportService {
    void createReport(ReportCreateDto reportDto);
    List<ReportDto> getReportsByStatus(ReportStatus status);
    ReportDto resolveReport(Long reportId);
}