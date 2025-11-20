package com.project.Houses.dto.chat;

import com.project.Houses.dto.user.UserProfileDto;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class DealInfoDto {
    private ProjectInfo project;
    private UserProfileDto buyer;
    private UserProfileDto seller;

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