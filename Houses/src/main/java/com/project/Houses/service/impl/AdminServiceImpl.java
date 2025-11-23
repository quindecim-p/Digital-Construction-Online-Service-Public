package com.project.Houses.service.impl;

import com.project.Houses.dto.auth.SignUpRequest;
import com.project.Houses.dto.comment.CommentDto;
import com.project.Houses.dto.review.ReviewDto;
import com.project.Houses.dto.stats.AdminStatisticsDto;
import com.project.Houses.dto.user.AdminUserDto;
import com.project.Houses.dto.user.AdminUserUpdateDto;
import com.project.Houses.entity.*;
import com.project.Houses.enums.ApplicationStatus;
import com.project.Houses.enums.ProjectStatus;
import com.project.Houses.enums.ReportStatus;
import com.project.Houses.enums.Role;
import com.project.Houses.repository.*;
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

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final PasswordEncoder passwordEncoder;
    private final ProjectRepository projectRepository;
    private final CommentRepository commentRepository;
    private final ReviewRepository reviewRepository;
    private final ReportRepository reportRepository;
    private final ApplicationRepository applicationRepository;

    @Override
    @Transactional(readOnly = true)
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
        findAndAuthorizeTargetUser(userId, true);
        userRepository.deleteById(userId);
    }

    @Override
    @Transactional
    public void blockUser(Long userId) {
        User userToBlock = findAndAuthorizeTargetUser(userId, true);
        userToBlock.setLocked(true);
        userRepository.save(userToBlock);
    }

    @Override
    @Transactional
    public void unblockUser(Long userId) {
        User userToUnblock = findAndAuthorizeTargetUser(userId, false);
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

        if (userToUpdate.getPersonalData() == null) {
            PersonalData newData = new PersonalData();
            newData.setUser(userToUpdate);
            userToUpdate.setPersonalData(newData);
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

    @Override
    @Transactional(readOnly = true)
    public AdminStatisticsDto getAdminStatistics() {
        AdminStatisticsDto dto = new AdminStatisticsDto();

        dto.setTotalUsers(userRepository.count());
        dto.setTotalBuyers(userRepository.countByRole(Role.ROLE_BUYER));
        dto.setTotalSellers(userRepository.countByRole(Role.ROLE_SELLER));
        dto.setTotalAdmins(userRepository.countByRole(Role.ROLE_ADMIN));
        dto.setBlockedUsers(userRepository.countByLockedTrue());

        List<Project> allProjects = projectRepository.findAll();
        dto.setTotalProjects(allProjects.size());

        dto.setActiveProjects(allProjects.stream()
                .filter(p -> p.getStatus() == ProjectStatus.FOR_SALE)
                .count());

        dto.setProjectsUnderConstruction(allProjects.stream()
                .filter(p -> p.getStatus() == ProjectStatus.UNDER_CONSTRUCTION)
                .count());

        List<Project> soldProjects = allProjects.stream()
                .filter(p -> p.getStatus() == ProjectStatus.SOLD)
                .toList();
        dto.setSoldProjects(soldProjects.size());

        dto.setTotalComments(commentRepository.count());
        dto.setTotalReviews(reviewRepository.count());

        BigDecimal volume = soldProjects.stream()
                .map(Project::getPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        dto.setTotalSalesVolume(volume);

        List<Application> allApps = applicationRepository.findAll();
        dto.setTotalApplications(allApps.size());

        dto.setApprovedApplications(allApps.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.APPROVED)
                .count());

        dto.setTotalReports(reportRepository.count());
        dto.setOpenReports(reportRepository.countByStatus(ReportStatus.OPEN));
        dto.setResolvedReports(reportRepository.countByStatus(ReportStatus.RESOLVED));

        return dto;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CommentDto> getModerationComments(String searchUser, Sort.Direction direction) {
        Sort sort = Sort.by(direction, "createdAt");
        List<Comment> comments;

        if (StringUtils.hasText(searchUser)) {
            comments = commentRepository.findByAuthorLoginContainingIgnoreCase(searchUser, sort);
        } else {
            comments = commentRepository.findAll(sort);
        }

        return comments.stream()
                .map(c -> modelMapper.map(c, CommentDto.class))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDto> getModerationReviews(String searchUser, Sort.Direction direction) {
        Sort sort = Sort.by(direction, "createdAt");
        List<Review> reviews;

        if (StringUtils.hasText(searchUser)) {
            reviews = reviewRepository.findByAuthorLoginContainingIgnoreCase(searchUser, sort);
        } else {
            reviews = reviewRepository.findAll(sort);
        }

        return reviews.stream()
                .map(r -> modelMapper.map(r, ReviewDto.class))
                .toList();
    }

    @Override
    @Transactional
    public void deleteComment(Long id) {
        commentRepository.deleteById(id);
    }

    @Override
    @Transactional
    public void deleteReview(Long id) {
        reviewRepository.deleteById(id);
    }

    @Override
    @Transactional
    public void deleteProject(Long id) {
        if (!projectRepository.existsById(id)) {
            throw new IllegalArgumentException("Проект с ID " + id + " не найден");
        }
        projectRepository.deleteById(id);
    }

    @Override
    @Transactional
    public void deleteAllContentByUser(String login) {
        User user = userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalArgumentException("Пользователь с логином " + login + " не найден"));
        commentRepository.deleteByAuthor(user);
        reviewRepository.deleteByAuthor(user);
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

    /**
     * Универсальный метод поиска и проверки прав доступа к пользователю.
     */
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

    private void validateNewUserCredentials(SignUpRequest request) {
        if (userRepository.existsByLogin(request.getLogin())) throw new IllegalArgumentException("Этот логин уже занят");
        if (userRepository.existsByPersonalDataEmail(request.getEmail())) throw new IllegalArgumentException("Этот email уже используется");
        if (userRepository.existsByPersonalDataPhoneNumber(request.getPhoneNumber())) throw new IllegalArgumentException("Этот номер телефона уже зарегистрирован");
        if (request.getRole() == Role.ROLE_SELLER && !StringUtils.hasText(request.getCompanyName())) throw new IllegalArgumentException("Название компании обязательно для риелтора");
    }

    private void validateUserCredentialsOnUpdate(AdminUserUpdateDto updateDto, User userToUpdate) {
        if (!userToUpdate.getLogin().equals(updateDto.getLogin()) && userRepository.existsByLogin(updateDto.getLogin())) throw new IllegalArgumentException("Этот логин уже занят");
        if (!userToUpdate.getPersonalData().getEmail().equals(updateDto.getEmail()) && userRepository.existsByPersonalDataEmail(updateDto.getEmail())) throw new IllegalArgumentException("Этот email уже используется");
        if (!userToUpdate.getPersonalData().getPhoneNumber().equals(updateDto.getPhoneNumber()) && userRepository.existsByPersonalDataPhoneNumber(updateDto.getPhoneNumber())) throw new IllegalArgumentException("Этот номер телефона уже зарегистрирован");
        if (updateDto.getRole() == Role.ROLE_SELLER && !StringUtils.hasText(updateDto.getCompanyName())) throw new IllegalArgumentException("Название компании обязательно для риелтора");
    }
}