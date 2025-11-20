package com.project.Houses.dto.application;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.project.Houses.enums.ApplicationStatus;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class ApplicationBuyerDto {

    private Long id;
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime submittedAt;
    private ApplicationStatus status;
    private String buyerComment;
    private ProjectInfo projectInfo;
    private UUID chatId;

    @Data
    public static class ProjectInfo {
        private Long id;
        private String title;
        private Double price;
        private String mainImageUrl;
    }
}