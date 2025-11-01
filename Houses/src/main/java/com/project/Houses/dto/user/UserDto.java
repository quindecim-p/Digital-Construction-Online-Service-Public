package com.project.Houses.dto.user;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserDto {
    private Long id;
    private String login;
    private String role;
    private LocalDateTime registrationDate;
    private LocalDateTime lastLoginDate;
    private PersonalDataDto personalData;
}