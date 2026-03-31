package com.project.Houses.dto.user;

import lombok.Data;

@Data
public class NotificationSettingsDto {
    private boolean pushEnabled;
    private boolean emailEnabled;
}