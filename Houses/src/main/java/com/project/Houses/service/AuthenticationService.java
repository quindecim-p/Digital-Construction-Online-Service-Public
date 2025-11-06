package com.project.Houses.service;

import com.project.Houses.dto.auth.JwtAuthenticationResponse;
import com.project.Houses.dto.auth.SignInRequest;
import com.project.Houses.dto.auth.SignUpRequest;

public interface AuthenticationService {
    JwtAuthenticationResponse signup(SignUpRequest request);
    JwtAuthenticationResponse signin(SignInRequest request);
    void forgotPassword(String email);
    void resetPassword(String token, String newPassword);
}