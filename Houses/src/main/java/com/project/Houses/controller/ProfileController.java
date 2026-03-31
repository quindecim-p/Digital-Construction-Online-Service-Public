package com.project.Houses.controller;

import com.project.Houses.dto.user.PasswordChangeDto;
import com.project.Houses.dto.user.ProfileUpdateDto;
import com.project.Houses.dto.user.UserProfileDto;
import com.project.Houses.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ResponseEntity<UserProfileDto> getCurrentUserProfile(@AuthenticationPrincipal UserDetails currentUser) {
        return ResponseEntity.ok(profileService.getProfile(currentUser));
    }

    @PutMapping
    public ResponseEntity<UserProfileDto> updateCurrentUserProfile(
            @AuthenticationPrincipal UserDetails currentUser,
            @Valid @RequestBody ProfileUpdateDto profileUpdateDto) {
        return ResponseEntity.ok(profileService.updateProfile(currentUser, profileUpdateDto));
    }

    @PutMapping("/change-password")
    public ResponseEntity<Void> changeCurrentUserPassword(
            @AuthenticationPrincipal UserDetails currentUser,
            @Valid @RequestBody PasswordChangeDto passwordChangeDto) {
        profileService.changePassword(currentUser, passwordChangeDto);
        return new ResponseEntity<>(HttpStatus.OK);
    }

    @GetMapping("/settings")
    public ResponseEntity<com.project.Houses.dto.user.NotificationSettingsDto> getSettings() {
        return ResponseEntity.ok(profileService.getNotificationSettings());
    }

    @PutMapping("/settings")
    public ResponseEntity<Void> updateSettings(@RequestBody com.project.Houses.dto.user.NotificationSettingsDto dto) {
        profileService.updateNotificationSettings(dto);
        return ResponseEntity.ok().build();
    }
}