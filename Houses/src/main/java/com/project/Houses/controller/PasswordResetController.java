package com.project.Houses.controller;

import com.project.Houses.dto.auth.PasswordForgotDto;
import com.project.Houses.dto.auth.PasswordResetDto;
import com.project.Houses.service.AuthenticationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth/password")
@RequiredArgsConstructor
public class PasswordResetController {

    private final AuthenticationService authenticationService;

    @PostMapping("/forgot")
    public ResponseEntity<Void> forgotPassword(@Valid @RequestBody PasswordForgotDto forgotDto) {
        authenticationService.forgotPassword(forgotDto.getEmail());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/reset")
    public ResponseEntity<Void> resetPassword(@Valid @RequestBody PasswordResetDto resetDto) {
        authenticationService.resetPassword(resetDto.getToken(), resetDto.getNewPassword());
        return ResponseEntity.ok().build();
    }
}