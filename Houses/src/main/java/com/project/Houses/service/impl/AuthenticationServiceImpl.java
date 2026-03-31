package com.project.Houses.service.impl;

import com.project.Houses.dto.auth.JwtAuthenticationResponse;
import com.project.Houses.dto.auth.SignInRequest;
import com.project.Houses.dto.auth.SignUpRequest;
import com.project.Houses.dto.auth.VerifyEmailRequest;
import com.project.Houses.entity.PersonalData;
import com.project.Houses.entity.User;
import com.project.Houses.enums.Role;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.AuthenticationService;
import com.project.Houses.service.EmailService;
import com.project.Houses.service.JwtService;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class AuthenticationServiceImpl implements AuthenticationService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;
    private final ModelMapper modelMapper;

    private final Map<String, PendingRegistration> pendingRegistrations = new ConcurrentHashMap<>();

    @Override
    public void signup(SignUpRequest request) {
        validateNewUserCredentials(request);

        String normalizedEmail = request.getEmail().trim().toLowerCase();

        String code = String.valueOf(new Random().nextInt(900000) + 100000);

        request.setPassword(passwordEncoder.encode(request.getPassword()));
        request.setEmail(normalizedEmail);

        PendingRegistration pending = new PendingRegistration(
                request,
                code,
                LocalDateTime.now().plusMinutes(15)
        );

        pendingRegistrations.put(normalizedEmail, pending);

        emailService.sendVerificationEmail(normalizedEmail, code);
    }

    @Override
    @Transactional
    public JwtAuthenticationResponse verifyEmail(VerifyEmailRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        String normalizedCode = request.getCode().trim();

        if (!pendingRegistrations.containsKey(normalizedEmail)) {

            if (userRepository.existsByPersonalDataEmail(normalizedEmail)) {
                throw new IllegalArgumentException("Пользователь уже зарегистрирован. Войдите в систему.");
            }
            throw new IllegalArgumentException("Заявка не найдена. Возможно, истекло время. Пройдите регистрацию заново.");
        }

        PendingRegistration pending = pendingRegistrations.get(normalizedEmail);

        if (pending.getExpiryDate().isBefore(LocalDateTime.now())) {
            pendingRegistrations.remove(normalizedEmail);
            throw new IllegalArgumentException("Код истек.");
        }

        if (!pending.getVerificationCode().equals(normalizedCode)) {
            throw new IllegalArgumentException("Неверный код подтверждения.");
        }

        SignUpRequest originalData = pending.getSignUpRequest();

        User user = modelMapper.map(originalData, User.class);
        user.setPassword(originalData.getPassword());

        PersonalData personalData = modelMapper.map(originalData, PersonalData.class);
        personalData.setEmail(normalizedEmail);

        user.setPersonalData(personalData);
        personalData.setUser(user);
        user.setLocked(false);

        userRepository.save(user);

        pendingRegistrations.remove(normalizedEmail);

        var jwt = jwtService.generateToken(user);
        return new JwtAuthenticationResponse(jwt);
    }

    @Scheduled(cron = "0 0 * * * *")
    public void removeExpiredRegistrations() {
        pendingRegistrations.entrySet().removeIf(e -> e.getValue().getExpiryDate().isBefore(LocalDateTime.now()));
    }

    @Override
    @Transactional
    public JwtAuthenticationResponse signin(SignInRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getLogin(), request.getPassword()));

        var user = userRepository.findByLogin(request.getLogin())
                .orElseThrow(() -> new IllegalArgumentException("Неверный логин или пароль"));

        user.setLastLoginDate(LocalDateTime.now());
        userRepository.save(user);

        var jwt = jwtService.generateToken(user);
        return new JwtAuthenticationResponse(jwt);
    }

    @Override
    @Transactional
    public void forgotPassword(String email) {
        User user = userRepository.findByPersonalDataEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Пользователь с таким email не найден"));

        String token = UUID.randomUUID().toString();
        user.setPasswordResetToken(token);
        user.setTokenExpiryDate(LocalDateTime.now().plusHours(1));

        userRepository.save(user);
        emailService.sendPasswordResetEmail(user.getPersonalData().getEmail(), token);
    }

    @Override
    @Transactional
    public void resetPassword(String token, String newPassword) {
        User user = userRepository.findByPasswordResetToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Неверный или просроченный токен"));

        if (user.getTokenExpiryDate().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Неверный или просроченный токен");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setPasswordResetToken(null);
        user.setTokenExpiryDate(null);

        userRepository.save(user);
    }

    private void validateNewUserCredentials(SignUpRequest request) {
        if (userRepository.existsByLogin(request.getLogin())) throw new IllegalArgumentException("Этот логин уже занят");
        if (userRepository.existsByPersonalDataEmail(request.getEmail())) throw new IllegalArgumentException("Этот email уже используется");
        if (userRepository.existsByPersonalDataPhoneNumber(request.getPhoneNumber())) throw new IllegalArgumentException("Этот номер телефона уже зарегистрирован");
        if (request.getRole() == Role.ROLE_SELLER && !StringUtils.hasText(request.getCompanyName())) throw new IllegalArgumentException("Название компании обязательно для подрядчика");
    }

    @Data
    @AllArgsConstructor
    private static class PendingRegistration {
        private SignUpRequest signUpRequest;
        private String verificationCode;
        private LocalDateTime expiryDate;
    }
}