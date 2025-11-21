package com.project.Houses.dto.chat;

import com.project.Houses.dto.user.UserProfileDto;
import com.project.Houses.enums.ApplicationStatus;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class DealInfoDto {
    private ApplicationStatus status;
    private ProjectInfo project;
    private UserProfileDto buyer;
    private UserProfileDto seller;
    private Long closedById;

    @Data
    public static class ProjectInfo {
        private Long id;
        private String title;
        private String address;
        private BigDecimal price;
        private Double houseArea;
        private Integer roomCount;
    }
}