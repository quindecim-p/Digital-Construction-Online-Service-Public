package com.project.Houses.service;

public interface EmailService {
    void sendPasswordResetEmail(String to, String token);
    public void sendVerificationEmail(String to, String code);
}