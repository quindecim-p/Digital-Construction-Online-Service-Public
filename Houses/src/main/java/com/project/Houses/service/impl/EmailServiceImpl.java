package com.project.Houses.service.impl;

import com.project.Houses.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Override
    public void sendPasswordResetEmail(String to, String token) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Восстановление пароля для PrimeEstates");
        message.setText("Здравствуйте,\n\nЧтобы сбросить пароль, перейдите по следующей ссылке:\n"
                + "http://localhost:3000/reset-password?token=" + token
                + "\n\nЕсли вы не запрашивали сброс пароля, просто проигнорируйте это письмо.\n"
                + "С уважением, команда PrimeEstates.");

        mailSender.send(message);
    }
}