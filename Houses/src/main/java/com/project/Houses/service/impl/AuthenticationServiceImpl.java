package com.project.Houses.service.impl;

import com.project.Houses.dto.auth.JwtAuthenticationResponse;
import com.project.Houses.dto.auth.SignInRequest;
import com.project.Houses.dto.auth.SignUpRequest;
import com.project.Houses.entity.PersonalData;
import com.project.Houses.entity.User;
import com.project.Houses.enums.Role;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.AuthenticationService;
import com.project.Houses.service.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthenticationServiceImpl implements AuthenticationService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Override
    @Transactional
    public JwtAuthenticationResponse signup(SignUpRequest request) {
        if (request.getRole() == Role.ROLE_SELLER) {
            if (!StringUtils.hasText(request.getCompanyName())) {
                throw new IllegalArgumentException("Название компании обязательно для риелтора.");
            }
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
    @Transactional // <-- Добавляем аннотацию, так как теперь мы изменяем данные
    public JwtAuthenticationResponse signin(SignInRequest request) {
        // 1. Проверяем, что логин и пароль верны
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getLogin(), request.getPassword()));

        // 2. Находим пользователя в базе
        var user = userRepository.findByLogin(request.getLogin())
                .orElseThrow(() -> new IllegalArgumentException("Неверный логин или пароль."));

        // 3. Устанавливаем текущее время в поле lastLoginDate
        user.setLastLoginDate(LocalDateTime.now()); // <-- НОВАЯ СТРОКА

        // 4. Сохраняем обновленного пользователя обратно в базу данных
        userRepository.save(user); // <-- НОВАЯ СТРОКА

        // 5. Генерируем токен и возвращаем его
        var jwt = jwtService.generateToken(user);
        return new JwtAuthenticationResponse(jwt);
    }
}