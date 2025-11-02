package com.project.Houses.controller;

import com.project.Houses.dto.user.ProfileUpdateDto;
import com.project.Houses.dto.user.UserProfileDto;
import com.project.Houses.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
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
}