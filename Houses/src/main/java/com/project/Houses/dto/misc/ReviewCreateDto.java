package com.project.Houses.dto.misc;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ReviewCreateDto {
    @NotNull(message = "Рейтинг не может быть пустым")
    @Min(value = 1, message = "Минимальный рейтинг - 1")
    @Max(value = 5, message = "Максимальный рейтинг - 5")
    private int rating;

    @NotBlank(message = "Текст отзыва не может быть пустым")
    private String text;

    @NotNull(message = "ID проекта не может быть пустым")
    private Long projectId;
}