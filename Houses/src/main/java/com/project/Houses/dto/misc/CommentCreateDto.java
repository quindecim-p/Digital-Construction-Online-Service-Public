package com.project.Houses.dto.misc;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CommentCreateDto {
    @NotBlank(message = "Текст комментария не может быть пустым")
    private String text;

    @NotNull(message = "ID проекта не может быть пустым")
    private Long projectId;
}