package com.project.Houses.dto.chat;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MessageCreateDto {
    @NotBlank(message = "Сообщение не может быть пустым")
    private String content;
}