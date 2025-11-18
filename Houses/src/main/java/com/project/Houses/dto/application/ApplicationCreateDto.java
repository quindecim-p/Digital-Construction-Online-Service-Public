package com.project.Houses.dto.application;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ApplicationCreateDto {
    @Size(max = 2000, message = "Комментарий не должен превышать 2000 символов")
    private String buyerComment;
}