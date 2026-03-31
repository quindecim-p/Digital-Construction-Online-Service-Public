package com.project.Houses.service;

import com.project.Houses.dto.user.NotificationSettingsDto;
import com.project.Houses.dto.user.PasswordChangeDto;
import com.project.Houses.dto.user.ProfileUpdateDto;
import com.project.Houses.dto.user.UserProfileDto;
import org.springframework.security.core.userdetails.UserDetails;

public interface ProfileService {
    UserProfileDto getProfile(UserDetails currentUser);
    UserProfileDto updateProfile(UserDetails currentUser, ProfileUpdateDto profileUpdateDto);
    void changePassword(UserDetails currentUser, PasswordChangeDto passwordChangeDto);
    NotificationSettingsDto getNotificationSettings();
    void updateNotificationSettings(NotificationSettingsDto dto);
}