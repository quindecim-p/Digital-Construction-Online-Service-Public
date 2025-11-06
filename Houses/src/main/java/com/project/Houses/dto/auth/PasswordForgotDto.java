package com.project.Houses.dto.auth;

import jakarta.validation.constraints.Email;
import lombok.Data;

@Data
public class PasswordForgotDto {
    @Email(message = "Некорректный формат email")
    private String email;
}