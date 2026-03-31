package com.project.Houses.service;

public interface EmailService {
    void sendPasswordResetEmail(String to, String token);
    void sendVerificationEmail(String to, String code);
    void sendStatusUpdateEmail(String to, String projectName, String newStatus, String messageText);
}