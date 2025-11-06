package com.project.Houses.service.impl;

import com.project.Houses.dto.auth.JwtAuthenticationResponse;
import com.project.Houses.dto.auth.SignInRequest;
import com.project.Houses.dto.auth.SignUpRequest;
import com.project.Houses.entity.PersonalData;
import com.project.Houses.entity.User;
import com.project.Houses.enums.Role;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.AuthenticationService;
import com.project.Houses.service.EmailService;
import com.project.Houses.service.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthenticationServiceImpl implements AuthenticationService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

    @Override
    @Transactional
    public JwtAuthenticationResponse signup(SignUpRequest request) {

        if (userRepository.existsByLogin(request.getLogin())) {
            throw new IllegalArgumentException("Этот логин уже занят");
        }
        if (userRepository.existsByPersonalDataEmail(request.getEmail())) {
            throw new IllegalArgumentException("Этот email уже используется");
        }
        if (userRepository.existsByPersonalDataPhoneNumber(request.getPhoneNumber())) {
            throw new IllegalArgumentException("Этот номер телефона уже зарегистрирован");
        }

        if (request.getRole() == Role.ROLE_SELLER && !StringUtils.hasText(request.getCompanyName())) {
            throw new IllegalArgumentException("Название компании обязательно для риелтора");
        }

        var user = new User();
        user.setLogin(request.getLogin());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());

        var personalData = getPersonalData(request, user);

        user.setPersonalData(personalData);

        userRepository.save(user);
        var jwt = jwtService.generateToken(user);
        return new JwtAuthenticationResponse(jwt);
    }

    private static PersonalData getPersonalData(SignUpRequest request, User user) {
        var personalData = new PersonalData();
        personalData.setEmail(request.getEmail());
        personalData.setFirstName(request.getFirstName());
        personalData.setLastName(request.getLastName());
        personalData.setPhoneNumber(request.getPhoneNumber());

        if (request.getRole() == Role.ROLE_SELLER) {
            personalData.setCompanyName(request.getCompanyName());
            personalData.setRealtorInfo(request.getRealtorInfo());
        }

        personalData.setUser(user);
        return personalData;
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
}