package com.project.Houses.dto.stats;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class AdminStatisticsDto {
    private long totalUsers;
    private long totalBuyers;
    private long totalSellers;
    private long totalAdmins;
    private long blockedUsers;

    private long totalProjects;
    private long activeProjects;
    private long soldProjects;
    private long projectsUnderConstruction;

    private long totalComments;
    private long totalReviews;

    private BigDecimal totalSalesVolume;
    private long totalApplications;
    private long approvedApplications;

    private long totalReports;
    private long openReports;
    private long resolvedReports;
}