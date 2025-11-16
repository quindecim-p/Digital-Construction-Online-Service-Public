package com.project.Houses.dto.project;

import com.project.Houses.enums.ProjectStatus;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class SellerProjectDto {
    private Long id;
    private String title;
    private String address;
    private BigDecimal price;
    private Double houseArea;
    private Integer roomCount;
    private ProjectStatus status;
    private LocalDateTime createdAt;
    private String primaryImageUrl;

    private Long viewCount;
    private int commentCount;
    private int reviewCount;
    private double averageRating;
}