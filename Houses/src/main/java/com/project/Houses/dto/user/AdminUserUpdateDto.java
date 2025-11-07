package com.project.Houses.dto.user;

import com.project.Houses.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AdminUserUpdateDto {

    @NotBlank(message = "Логин не может быть пустым")
    @Size(min = 4, max = 50, message = "Логин должен содержать от 4 до 50 символов")
    private String login;

    @NotBlank(message = "Email не может быть пустым")
    @Email(message = "Некорректный формат email")
    private String email;

    @NotBlank(message = "Имя не может быть пустым")
    private String firstName;

    @NotBlank(message = "Фамилия не может быть пустой")
    private String lastName;

    @NotBlank(message = "Номер телефона не может быть пустым")
    @Pattern(regexp = "^\\+375\\d{9}$", message = "Номер телефона должен быть в формате +375XXXXXXXXX")
    private String phoneNumber;

    @NotNull(message = "Необходимо выбрать роль")
    private Role role;

    private String companyName;
    private String realtorInfo;

    @Pattern(regexp = "^$|.{8,255}", message = "Новый пароль должен содержать от 8 до 255 символов")
    private String newPassword;
}