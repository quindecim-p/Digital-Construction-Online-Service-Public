package com.project.Houses.service.impl;

import com.project.Houses.dto.auth.SignUpRequest;
import com.project.Houses.dto.user.AdminUserDto;
import com.project.Houses.dto.user.AdminUserUpdateDto;
import com.project.Houses.entity.PersonalData;
import com.project.Houses.entity.User;
import com.project.Houses.enums.Role;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.AdminService;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    public List<AdminUserDto> getAllUsers(String searchTerm, String role, String sortBy, Sort.Direction direction) {
        String sortField = "contacts".equals(sortBy) ? "personalData.lastName" : sortBy;
        Sort sort = Sort.by(direction, sortField);

        Specification<User> spec = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            Join<User, PersonalData> personalDataJoin = root.join("personalData", jakarta.persistence.criteria.JoinType.LEFT);

            if (StringUtils.hasText(role)) {
                try {
                    Role roleEnum = Role.valueOf("ROLE_" + role.toUpperCase());
                    predicates.add(criteriaBuilder.equal(root.get("role"), roleEnum));
                } catch (IllegalArgumentException e) {
                    throw new IllegalArgumentException("Неверное значение для роли: " + role);
                }
            }

            if (StringUtils.hasText(searchTerm)) {
                String pattern = "%" + searchTerm.toLowerCase() + "%";
                predicates.add(criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("login")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(personalDataJoin.get("firstName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(personalDataJoin.get("lastName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(personalDataJoin.get("email")), pattern)
                ));
            }
            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
        List<User> users = userRepository.findAll(spec, sort);
        return users.stream()
                .map(user -> modelMapper.map(user, AdminUserDto.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteUser(Long userId) {
        User currentUser = getCurrentUser();
        if (userId.equals(currentUser.getId())) {
            throw new IllegalStateException("Вы не можете удалить свой собственный аккаунт");
        }
        User userToDelete = findUserById(userId);
        checkPermissions(userToDelete, currentUser);
        userRepository.deleteById(userId);
    }

    @Override
    @Transactional
    public void blockUser(Long userId) {
        User currentUser = getCurrentUser();
        if (userId.equals(currentUser.getId())) {
            throw new IllegalStateException("Вы не можете заблокировать свой собственный аккаунт");
        }
        User userToBlock = findUserById(userId);
        checkPermissions(userToBlock, currentUser);
        userToBlock.setLocked(true);
        userRepository.save(userToBlock);
    }

    @Override
    @Transactional
    public void unblockUser(Long userId) {
        User userToUnblock = findUserById(userId);
        checkPermissions(userToUnblock, getCurrentUser());
        userToUnblock.setLocked(false);
        userRepository.save(userToUnblock);
    }

    @Override
    @Transactional
    public AdminUserDto updateUser(Long userId, AdminUserUpdateDto updateDto) {
        User userToUpdate = findAndAuthorizeTargetUser(userId, false);

        if (updateDto.getRole() == Role.ROLE_ADMIN && userToUpdate.getRole() != Role.ROLE_ADMIN) {
            checkSuperAdminPermissions(getCurrentUser());
        }
        if (userToUpdate.getId().equals(getCurrentUser().getId()) && userToUpdate.getRole() == Role.ROLE_ADMIN && userToUpdate.getRole() != updateDto.getRole()) {
            throw new AccessDeniedException("Администратор не может изменить свою собственную роль.");
        }

        validateUserCredentialsOnUpdate(updateDto, userToUpdate);

        userToUpdate.setLogin(updateDto.getLogin());
        userToUpdate.setRole(updateDto.getRole());

        if (StringUtils.hasText(updateDto.getNewPassword())) {
            userToUpdate.setPassword(passwordEncoder.encode(updateDto.getNewPassword()));
        }

        modelMapper.map(updateDto, userToUpdate.getPersonalData());

        if (updateDto.getRole() != Role.ROLE_SELLER) {
            userToUpdate.getPersonalData().setCompanyName(null);
            userToUpdate.getPersonalData().setRealtorInfo(null);
        }

        User updatedUser = userRepository.save(userToUpdate);
        return modelMapper.map(updatedUser, AdminUserDto.class);
    }

    @Override
    @Transactional
    public AdminUserDto createUser(SignUpRequest request) {
        validateNewUserCredentials(request);

        User user = modelMapper.map(request, User.class);
        PersonalData personalData = modelMapper.map(request, PersonalData.class);

        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPersonalData(personalData);
        personalData.setUser(user);

        User savedUser = userRepository.save(user);
        return modelMapper.map(savedUser, AdminUserDto.class);
    }

    private User findUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Пользователь не найден"));
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Текущий аутентифицированный пользователь не найден"));
    }

    private User findAndAuthorizeTargetUser(Long targetUserId, boolean disallowSelf) {
        User currentUser = getCurrentUser();
        if (disallowSelf && targetUserId.equals(currentUser.getId())) {
            throw new IllegalStateException("Вы не можете выполнить это действие над своим аккаунтом");
        }
        User targetUser = findUserById(targetUserId);
        checkPermissions(targetUser, currentUser);
        return targetUser;
    }

    private void checkPermissions(User targetUser, User currentUser) {
        if (targetUser.getId().equals(currentUser.getId())) {
            return;
        }
        if (targetUser.getRole() == Role.ROLE_ADMIN) {
            checkSuperAdminPermissions(currentUser);
        }
    }

    private void checkSuperAdminPermissions(User currentUser) {
        if (!"admin".equalsIgnoreCase(currentUser.getLogin())) {
            throw new AccessDeniedException("Только супер-администратор (admin) может изменять другие аккаунты администраторов.");
        }
    }

    /**
     * Проверяет уникальность данных при создании нового пользователя.
     */
    private void validateNewUserCredentials(SignUpRequest request) {
        if (userRepository.existsByLogin(request.getLogin())) throw new IllegalArgumentException("Этот логин уже занят");
        if (userRepository.existsByPersonalDataEmail(request.getEmail())) throw new IllegalArgumentException("Этот email уже используется");
        if (userRepository.existsByPersonalDataPhoneNumber(request.getPhoneNumber())) throw new IllegalArgumentException("Этот номер телефона уже зарегистрирован");
        if (request.getRole() == Role.ROLE_SELLER && !StringUtils.hasText(request.getCompanyName())) throw new IllegalArgumentException("Название компании обязательно для риелтора");
    }

    /**
     * Проверяет уникальность данных при обновлении существующего пользователя.
     */
    private void validateUserCredentialsOnUpdate(AdminUserUpdateDto updateDto, User userToUpdate) {
        if (!userToUpdate.getLogin().equals(updateDto.getLogin()) && userRepository.existsByLogin(updateDto.getLogin())) throw new IllegalArgumentException("Этот логин уже занят");
        if (!userToUpdate.getPersonalData().getEmail().equals(updateDto.getEmail()) && userRepository.existsByPersonalDataEmail(updateDto.getEmail())) throw new IllegalArgumentException("Этот email уже используется");
        if (!userToUpdate.getPersonalData().getPhoneNumber().equals(updateDto.getPhoneNumber()) && userRepository.existsByPersonalDataPhoneNumber(updateDto.getPhoneNumber())) throw new IllegalArgumentException("Этот номер телефона уже зарегистрирован");
        if (updateDto.getRole() == Role.ROLE_SELLER && !StringUtils.hasText(updateDto.getCompanyName())) throw new IllegalArgumentException("Название компании обязательно для риелтора");
    }
}