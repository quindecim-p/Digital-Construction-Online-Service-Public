package com.project.Houses.dto.application;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ApplicationCreateDto {
    @NotNull(message = "ID проекта не может быть пустым")
    private Long projectId;
    private String buyerComment;
}