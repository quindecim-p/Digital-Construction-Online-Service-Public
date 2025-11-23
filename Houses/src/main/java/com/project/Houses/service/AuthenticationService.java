package com.project.Houses.service;

import com.project.Houses.dto.auth.JwtAuthenticationResponse;
import com.project.Houses.dto.auth.SignInRequest;
import com.project.Houses.dto.auth.SignUpRequest;
import com.project.Houses.dto.auth.VerifyEmailRequest;

public interface AuthenticationService {
    void signup(SignUpRequest request);

    JwtAuthenticationResponse verifyEmail(VerifyEmailRequest request);

    JwtAuthenticationResponse signin(SignInRequest request);
    void forgotPassword(String email);
    void resetPassword(String token, String newPassword);
}