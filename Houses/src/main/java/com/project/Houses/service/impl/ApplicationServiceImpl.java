package com.project.Houses.service.impl;

import com.project.Houses.dto.application.ApplicationBuyerDto;
import com.project.Houses.dto.application.ApplicationCreateDto;
import com.project.Houses.entity.Application;
import com.project.Houses.entity.Project;
import com.project.Houses.entity.User;
import com.project.Houses.enums.ApplicationStatus;
import com.project.Houses.enums.ProjectStatus;
import com.project.Houses.exception.ApplicationAlreadyExistsException;
import com.project.Houses.repository.ApplicationRepository;
import com.project.Houses.repository.ProjectRepository;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.ApplicationService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public Long createApplication(Long projectId, ApplicationCreateDto applicationDto) {
        User currentUser = getCurrentUser();
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("Объект не найден"));

        if (project.getStatus() != ProjectStatus.FOR_SALE) {
            throw new IllegalStateException("На данный объект нельзя подать заявку, так как он не в продаже.");
        }

        if (project.getSeller().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("Вы не можете подать заявку на собственный объект.");
        }

        Optional<Application> existingApplicationOpt = applicationRepository.findByBuyerIdAndProjectId(currentUser.getId(), projectId);

        if (existingApplicationOpt.isPresent()) {
            Application existingApplication = existingApplicationOpt.get();

            if (existingApplication.getStatus() != ApplicationStatus.CANCELLED) {
                throw new ApplicationAlreadyExistsException("Вы уже подавали заявку на этот объект");
            } else {
                existingApplication.setStatus(ApplicationStatus.PENDING);
                existingApplication.setBuyerComment(applicationDto.getBuyerComment());
                existingApplication.setSubmittedAt(java.time.LocalDateTime.now());
                Application savedApplication = applicationRepository.save(existingApplication);
                return savedApplication.getId();
            }
        }

        Application newApplication = new Application();
        newApplication.setBuyer(currentUser);
        newApplication.setProject(project);
        newApplication.setBuyerComment(applicationDto.getBuyerComment());
        newApplication.setStatus(ApplicationStatus.PENDING);

        Application savedApplication = applicationRepository.save(newApplication);
        return savedApplication.getId();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ApplicationBuyerDto> getMyApplications(String search, ApplicationStatus status, String sortBy, Sort.Direction direction) {
        User currentUser = getCurrentUser();
        Sort sort = Sort.by(direction, sortBy);

        Specification<Application> spec = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(criteriaBuilder.equal(root.get("buyer"), currentUser));

            if (status != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), status));
            }

            if (search != null && !search.isBlank()) {
                Join<Application, Project> projectJoin = root.join("project");
                String pattern = "%" + search.toLowerCase() + "%";
                predicates.add(criteriaBuilder.like(criteriaBuilder.lower(projectJoin.get("title")), pattern));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };

        List<Application> applications = applicationRepository.findAll(spec, sort);
        return applications.stream()
                .map(application -> modelMapper.map(application, ApplicationBuyerDto.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void cancelMyApplication(Long applicationId) {
        User currentUser = getCurrentUser();
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Заявка не найдена"));

        if (!application.getBuyer().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("Вы не можете отменить чужую заявку");
        }
        if (application.getStatus() != ApplicationStatus.PENDING) {
            throw new IllegalStateException("Отменить можно только заявку в статусе 'Ожидает рассмотрения'");
        }
        application.setStatus(ApplicationStatus.CANCELLED);
        applicationRepository.save(application);
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Текущий аутентифицированный пользователь не найден"));
    }
}