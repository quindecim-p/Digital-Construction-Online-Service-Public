package com.project.Houses.service.impl;

import com.project.Houses.dto.user.NotificationSettingsDto;
import com.project.Houses.dto.user.PasswordChangeDto;
import com.project.Houses.dto.user.ProfileUpdateDto;
import com.project.Houses.dto.user.UserProfileDto;
import com.project.Houses.entity.User;
import com.project.Houses.enums.Role;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProfileServiceImpl implements ProfileService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ModelMapper modelMapper;

    @Override
    public UserProfileDto getProfile(UserDetails currentUser) {
        User user = findUserByDetails(currentUser);
        return modelMapper.map(user, UserProfileDto.class);
    }

    @Override
    @Transactional
    public UserProfileDto updateProfile(UserDetails currentUser, ProfileUpdateDto profileUpdateDto) {
        User user = findUserByDetails(currentUser);

        validateProfileUpdate(profileUpdateDto, user);

        modelMapper.map(profileUpdateDto, user.getPersonalData());

        if (user.getRole() != Role.ROLE_SELLER) {
            user.getPersonalData().setCompanyName(null);
            user.getPersonalData().setRealtorInfo(null);
        }

        return getProfile(currentUser);
    }

    @Override
    @Transactional
    public void changePassword(UserDetails currentUser, PasswordChangeDto passwordChangeDto) {
        User user = findUserByDetails(currentUser);

        if (!passwordEncoder.matches(passwordChangeDto.getOldPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Неверный текущий пароль");
        }

        user.setPassword(passwordEncoder.encode(passwordChangeDto.getNewPassword()));

        userRepository.save(user);
    }

    @Override
    @Transactional(readOnly = true)
    public NotificationSettingsDto getNotificationSettings() {
        User user = getCurrentUser();
        NotificationSettingsDto dto = new NotificationSettingsDto();
        dto.setPushEnabled(user.getPushNotificationsEnabled());
        dto.setEmailEnabled(user.getEmailNotificationsEnabled());
        return dto;
    }

    @Override
    @Transactional
    public void updateNotificationSettings(NotificationSettingsDto dto) {
        User user = getCurrentUser();
        user.setPushNotificationsEnabled(dto.isPushEnabled());
        user.setEmailNotificationsEnabled(dto.isEmailEnabled());
        userRepository.save(user);
    }

    private User findUserByDetails(UserDetails userDetails) {
        return userRepository.findByLogin(userDetails.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("Пользователь не найден"));
    }

    private void validateProfileUpdate(ProfileUpdateDto profileUpdateDto, User user) {
        if (!user.getPersonalData().getEmail().equals(profileUpdateDto.getEmail()) &&
                userRepository.existsByPersonalDataEmail(profileUpdateDto.getEmail())) {
            throw new IllegalArgumentException("Этот email уже используется другим пользователем");
        }

        if (!user.getPersonalData().getPhoneNumber().equals(profileUpdateDto.getPhoneNumber()) &&
                userRepository.existsByPersonalDataPhoneNumber(profileUpdateDto.getPhoneNumber())) {
            throw new IllegalArgumentException("Этот номер телефона уже зарегистрирован у другого пользователя");
        }
    }

    private Optional<User> getOptionalCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication instanceof AnonymousAuthenticationToken) {
            return Optional.empty();
        }
        String login = authentication.getName();
        return userRepository.findByLogin(login);
    }

    private User getCurrentUser() {
        return getOptionalCurrentUser().orElseThrow(() -> new IllegalStateException("Пользователь не аутентифицирован"));
    }
}