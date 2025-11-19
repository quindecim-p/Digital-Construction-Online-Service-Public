package com.project.Houses.dto.report;

import com.project.Houses.enums.ReportStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ReportDto {
    private Long id;
    private String authorLogin;
    private String content;
    private ReportStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime resolvedAt;
}