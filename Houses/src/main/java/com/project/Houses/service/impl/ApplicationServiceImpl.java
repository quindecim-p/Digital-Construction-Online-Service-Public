package com.project.Houses.service.impl;

import com.project.Houses.dto.application.ApplicationCreateDto;
import com.project.Houses.entity.Application;
import com.project.Houses.entity.Project;
import com.project.Houses.entity.User;
import com.project.Houses.enums.ApplicationStatus;
import com.project.Houses.enums.ProjectStatus;
import com.project.Houses.repository.ApplicationRepository;
import com.project.Houses.repository.ProjectRepository;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.ApplicationService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public Long createApplication(Long projectId, ApplicationCreateDto applicationDto) {
        User currentUser = getCurrentUser();
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("Объект не найден"));

        if (project.getStatus() != ProjectStatus.FOR_SALE) {
            throw new IllegalStateException("На данный объект нельзя подать заявку, так как он не в продаже.");
        }

        if (applicationRepository.existsByBuyerIdAndProjectId(currentUser.getId(), projectId)) {
            throw new IllegalStateException("Вы уже подавали заявку на этот объект.");
        }

        if (project.getSeller().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("Вы не можете подать заявку на собственный объект.");
        }

        Application application = new Application();
        application.setBuyer(currentUser);
        application.setProject(project);
        application.setBuyerComment(applicationDto.getBuyerComment());
        application.setStatus(ApplicationStatus.PENDING); // Начальный статус

        Application savedApplication = applicationRepository.save(application);
        return savedApplication.getId();
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Текущий аутентифицированный пользователь не найден"));
    }
}