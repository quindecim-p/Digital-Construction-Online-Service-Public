package com.project.Houses.dto.review;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ReviewCreateDto {
    @NotNull(message = "Рейтинг не может быть пустым")
    @Min(value = 1, message = "Минимальный рейтинг - 1")
    @Max(value = 5, message = "Максимальный рейтинг - 5")
    private Integer rating;

    @Size(max = 2000, message = "Текст отзыва не должен превышать 2000 символов")
    private String text;
}