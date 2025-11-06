package com.project.Houses.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PasswordResetDto {
    @NotBlank
    private String token;

    @NotBlank
    @Size(min = 8, max = 255, message = "Новый пароль должен содержать от 8 до 255 символов")
    private String newPassword;
}