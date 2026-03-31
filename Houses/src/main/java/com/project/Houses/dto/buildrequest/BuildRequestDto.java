package com.project.Houses.dto.buildrequest;

import com.project.Houses.enums.BuildRequestStatus;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class BuildRequestDto {
    private Long id;
    private Long buyerId;
    private String buyerFullName;
    private String buyerPhone;
    private String title;
    private String description;
    private String address;
    private BigDecimal budget;
    private Double houseArea;
    private Double plotArea;
    private Integer roomCount;
    private Integer floorCount;
    private String buyerComment;
    private BuildRequestStatus status;
    private String referenceImageUrl;
    private LocalDateTime createdAt;
}