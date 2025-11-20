package com.project.Houses.dto.application;

import com.project.Houses.enums.ApplicationStatus;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class ApplicationSellerDto {
    private Long id;
    private ApplicationStatus status;
    private LocalDateTime submittedAt;
    private String buyerComment;

    private BuyerInfo buyer;
    private ProjectInfo project;

    private UUID chatId;

    @Data
    public static class BuyerInfo {
        private Long id;
        private String login;
        private String firstName;
        private String lastName;
        private String email;
        private String phoneNumber;
    }

    @Data
    public static class ProjectInfo {
        private Long id;
        private String title;
    }
}