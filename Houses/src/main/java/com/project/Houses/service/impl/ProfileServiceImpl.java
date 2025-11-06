package com.project.Houses.service.impl;

import com.project.Houses.dto.user.PasswordChangeDto;
import com.project.Houses.dto.user.ProfileUpdateDto;
import com.project.Houses.dto.user.UserProfileDto;
import com.project.Houses.entity.PersonalData;
import com.project.Houses.entity.User;
import com.project.Houses.enums.Role;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProfileServiceImpl implements ProfileService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public UserProfileDto getProfile(UserDetails currentUser) {
        User user = findUserByDetails(currentUser);
        PersonalData personalData = user.getPersonalData();

        return UserProfileDto.builder()
                .login(user.getLogin())
                .email(personalData.getEmail())
                .firstName(personalData.getFirstName())
                .lastName(personalData.getLastName())
                .phoneNumber(personalData.getPhoneNumber())
                .companyName(personalData.getCompanyName())
                .realtorInfo(personalData.getRealtorInfo())
                .role(user.getRole().name())
                .build();
    }

    @Override
    @Transactional
    public UserProfileDto updateProfile(UserDetails currentUser, ProfileUpdateDto profileUpdateDto) {
        User user = findUserByDetails(currentUser);
        PersonalData personalData = user.getPersonalData();

        String newEmail = profileUpdateDto.getEmail();

        if (!personalData.getEmail().equals(newEmail)) {
            if (userRepository.existsByPersonalDataEmail(newEmail)) {
                throw new IllegalArgumentException("Этот email уже используется другим пользователем");
            }
        }

        String newPhoneNumber = profileUpdateDto.getPhoneNumber();

        if (!personalData.getPhoneNumber().equals(newPhoneNumber)) {
            if (userRepository.existsByPersonalDataPhoneNumber(newPhoneNumber)) {
                throw new IllegalArgumentException("Этот номер телефона уже зарегистрирован у другого пользователя");
            }
        }

        personalData.setEmail(profileUpdateDto.getEmail());
        personalData.setFirstName(profileUpdateDto.getFirstName());
        personalData.setLastName(profileUpdateDto.getLastName());
        personalData.setPhoneNumber(profileUpdateDto.getPhoneNumber());

        if (user.getRole() == Role.ROLE_SELLER) {
            personalData.setCompanyName(profileUpdateDto.getCompanyName());
            personalData.setRealtorInfo(profileUpdateDto.getRealtorInfo());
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

    private User findUserByDetails(UserDetails userDetails) {
        return userRepository.findByLogin(userDetails.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("Пользователь не найден"));
    }
}