package com.project.Houses.dto.stats;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class SellerStatisticsDto {
    private long totalProjects;
    private long projectsUnderConstruction;
    private long totalViews;
    private double averageRating;

    private long soldProjectsCount;
    private BigDecimal totalSoldAmount;
    private BigDecimal averageSoldPrice;

    private long totalApplications;
    private long pendingApplications;
    private long approvedApplications;
    private long rejectedApplications;
    private long closedApplications;

    private String mostViewedProjectTitle;
    private Long mostViewedProjectViews;
    private double conversionRate;
}