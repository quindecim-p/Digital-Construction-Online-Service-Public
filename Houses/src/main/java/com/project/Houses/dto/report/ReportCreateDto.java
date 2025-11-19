package com.project.Houses.dto.report;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ReportCreateDto {
    @NotBlank(message = "Сообщение не может быть пустым")
    @Size(min = 10, max = 2000, message = "Сообщение должно содержать от 10 до 2000 символов")
    private String content;
}