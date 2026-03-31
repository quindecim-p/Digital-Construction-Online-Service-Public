package com.project.Houses.service.impl;

import com.project.Houses.service.EmailService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Override
    @Async
    public void sendPasswordResetEmail(String to, String token) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom("noreply@primeestates.com");
            helper.setTo(to);
            helper.setSubject("Восстановление пароля | PrimeEstates");

            String resetLink = "http://localhost:3000/reset-password?token=" + token;

            String htmlContent = String.format(
                    "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #121212; color: #EAEAEA; padding: 20px; border-radius: 8px; border: 1px solid #3a3a3a;'>" +
                            "  <div style='text-align: center; border-bottom: 1px solid #3a3a3a; padding-bottom: 20px; margin-bottom: 20px;'>" +
                            "    <h1 style='color: #D4AF37; margin: 0; font-size: 24px;'>PrimeEstates</h1>" +
                            "  </div>" +
                            "  <div style='text-align: center;'>" +
                            "    <p style='font-size: 16px; color: #A0A0A0; margin-bottom: 30px;'>Вы запросили сброс пароля. Нажмите на кнопку ниже, чтобы создать новый пароль:</p>" +
                            "    <a href='%s' style='background-color: #D4AF37; color: #121212; text-decoration: none; padding: 15px 30px; font-weight: bold; font-size: 16px; border-radius: 6px; display: inline-block; margin-bottom: 30px;'>Сбросить пароль</a>" +
                            "    <p style='font-size: 14px; color: #777;'>Если вы не запрашивали смену пароля, просто проигнорируйте это письмо.</p>" +
                            "    <p style='font-size: 14px; color: #777;'>Ссылка действительна 1 час.</p>" +
                            "  </div>" +
                            "  <div style='margin-top: 30px; border-top: 1px solid #3a3a3a; padding-top: 20px; text-align: center; font-size: 12px; color: #555;'>" +
                            "    &copy; 2025 PrimeEstates. Все права защищены." +
                            "  </div>" +
                            "</div>",
                    resetLink
            );

            helper.setText(htmlContent, true);
            mailSender.send(message);

        } catch (MessagingException e) {
            throw new RuntimeException("Ошибка отправки email сброса пароля", e);
        }
    }

    @Override
    @Async
    public void sendVerificationEmail(String to, String code) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom("noreply@primeestates.com");
            helper.setTo(to);
            helper.setSubject("Подтверждение регистрации | PrimeEstates");

            String htmlContent = String.format(
                    "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #121212; color: #EAEAEA; padding: 20px; border-radius: 8px; border: 1px solid #3a3a3a;'>" +
                            "  <div style='text-align: center; border-bottom: 1px solid #3a3a3a; padding-bottom: 20px; margin-bottom: 20px;'>" +
                            "    <h1 style='color: #D4AF37; margin: 0; font-size: 24px;'>PrimeEstates</h1>" +
                            "  </div>" +
                            "  <div style='text-align: center;'>" +
                            "    <p style='font-size: 16px; color: #A0A0A0;'>Добро пожаловать! Для завершения регистрации введите этот код:</p>" +
                            "    <div style='font-size: 32px; font-weight: bold; color: #D4AF37; letter-spacing: 5px; margin: 30px 0; background-color: #1E1E1E; padding: 15px; border-radius: 8px; display: inline-block;'>%s</div>" +
                            "    <p style='font-size: 14px; color: #777;'>Код действителен в течение 15 минут.</p>" +
                            "  </div>" +
                            "  <div style='margin-top: 30px; border-top: 1px solid #3a3a3a; padding-top: 20px; text-align: center; font-size: 12px; color: #555;'>" +
                            "    &copy; 2025 PrimeEstates. Все права защищены." +
                            "  </div>" +
                            "</div>", code
            );

            helper.setText(htmlContent, true);
            mailSender.send(message);

        } catch (MessagingException e) {
            throw new RuntimeException("Ошибка отправки email", e);
        }
    }

    @Override
    @Async
    public void sendStatusUpdateEmail(String to, String projectName, String newStatus, String messageText) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom("noreply@primeestates.com");
            helper.setTo(to);
            helper.setSubject("Обновление статуса сделки | PrimeEstates");

            String htmlContent = String.format(
                    "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #121212; color: #EAEAEA; padding: 20px; border-radius: 8px; border: 1px solid #3a3a3a;'>" +
                            "  <div style='text-align: center; border-bottom: 1px solid #3a3a3a; padding-bottom: 20px; margin-bottom: 20px;'>" +
                            "    <h1 style='color: #D4AF37; margin: 0; font-size: 24px;'>PrimeEstates</h1>" +
                            "  </div>" +
                            "  <div style='padding: 0 20px;'>" +
                            "    <h2 style='color: #EAEAEA; font-size: 18px;'>Уведомление по объекту: <span style='color: #D4AF37;'>%s</span></h2>" +
                            "    <p style='font-size: 16px; color: #A0A0A0; line-height: 1.6;'>%s</p>" +
                            "    <div style='margin-top: 30px; text-align: center;'>" +
                            "       <a href='http://localhost:3000/my-applications' style='background-color: #D4AF37; color: #121212; text-decoration: none; padding: 12px 25px; font-weight: bold; font-size: 14px; border-radius: 6px; display: inline-block;'>Перейти в кабинет</a>" +
                            "    </div>" +
                            "  </div>" +
                            "  <div style='margin-top: 30px; border-top: 1px solid #3a3a3a; padding-top: 20px; text-align: center; font-size: 12px; color: #555;'>" +
                            "    Вы получили это письмо, так как в ваших настройках включены Email-уведомления.<br/>" +
                            "    &copy; 2026 PrimeEstates. Все права защищены." +
                            "  </div>" +
                            "</div>", projectName, messageText
            );

            helper.setText(htmlContent, true);
            mailSender.send(message);

        } catch (MessagingException e) {
            throw new RuntimeException("Ошибка отправки email уведомления", e);
        }
    }
}