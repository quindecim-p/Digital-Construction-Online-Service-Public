package com.project.Houses.service.impl;

import com.project.Houses.dto.application.ApplicationSellerDto;
import com.project.Houses.dto.kafka.ApplicationStatusEvent;
import com.project.Houses.dto.stats.SellerStatisticsDto;
import com.project.Houses.entity.Application;
import com.project.Houses.entity.PersonalData;
import com.project.Houses.entity.Project;
import com.project.Houses.entity.User;
import com.project.Houses.entity.Review;
import com.project.Houses.enums.ApplicationStatus;
import com.project.Houses.enums.ProjectStatus;
import com.project.Houses.repository.ApplicationRepository;
import com.project.Houses.repository.ProjectRepository;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.KafkaProducerService;
import com.project.Houses.service.SellerService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
@RequiredArgsConstructor
public class SellerServiceImpl implements SellerService {

    private final ApplicationRepository applicationRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final KafkaProducerService kafkaProducerService;
    private final ModelMapper modelMapper;

    @Override
    @Transactional(readOnly = true)
    public List<ApplicationSellerDto> getMyApplications(ApplicationStatus status, Long projectId, String search, String sortBy, Sort.Direction direction) {

        User currentUser = getCurrentUser();

        Specification<Application> spec = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(criteriaBuilder.equal(root.get("project").get("seller"), currentUser));

            if (status != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), status));
            }
            if (projectId != null) {
                predicates.add(criteriaBuilder.equal(root.get("project").get("id"), projectId));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.toLowerCase() + "%";
                Join<Application, User> buyerJoin = root.join("buyer", JoinType.LEFT);
                Join<User, PersonalData> personalDataJoin = buyerJoin.join("personalData", JoinType.LEFT);
                Predicate searchPredicate = criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(personalDataJoin.get("firstName")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(personalDataJoin.get("lastName")), pattern),
                        criteriaBuilder.like(personalDataJoin.get("phoneNumber"), pattern)
                );
                predicates.add(searchPredicate);
            }
            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };

        Sort sort = Sort.by(direction, sortBy);

        List<Application> filteredApplications = applicationRepository.findAll(spec, sort);

        if (filteredApplications.isEmpty()) {
            return new ArrayList<>();
        }

        List<ApplicationSellerDto> resultDto = new ArrayList<>();
        for (Application app : filteredApplications) {
            resultDto.add(modelMapper.map(app, ApplicationSellerDto.class));
        }

        return resultDto;
    }

    @Override
    @Transactional
    public void updateApplicationStatus(Long applicationId, ApplicationStatus newStatus) {
        User currentUser = getCurrentUser();
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("Заявка не найдена"));

        if (!application.getProject().getSeller().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("Вы не можете изменять чужую заявку.");
        }

        if (application.getStatus() != ApplicationStatus.PENDING) {
            throw new IllegalStateException("Изменить статус можно только у заявок, находящихся в обработке.");
        }

        if (newStatus == ApplicationStatus.APPROVED) {
            if (application.getChatId() == null) {
                application.setChatId(UUID.randomUUID());
            }
        }

        application.setStatus(newStatus);
        applicationRepository.save(application);

        String statusInRussian = translateStatus(newStatus);
        String messageText = String.format("Статус вашей заявки на объект \"%s\" изменен на: %s",
                application.getProject().getTitle(), statusInRussian);

        ApplicationStatusEvent event = new ApplicationStatusEvent(
                application.getId(),
                application.getBuyer().getId(),
                application.getProject().getTitle(),
                newStatus,
                messageText
        );

        kafkaProducerService.sendStatusUpdateEvent(event);
    }

    private String translateStatus(ApplicationStatus status) {
        return switch (status) {
            case PENDING -> "В обработке";
            case APPROVED -> "Одобрено";
            case REJECTED -> "Отклонено";
            case CLOSED -> "Закрыто";
            default -> status.name();
        };
    }

    @Override
    @Transactional(readOnly = true)
    public SellerStatisticsDto getSellerStatistics() {
        User currentUser = getCurrentUser();
        List<Project> projects = projectRepository.findAllBySeller(currentUser);

        SellerStatisticsDto dto = new SellerStatisticsDto();
        if (projects.isEmpty()) {
            dto.setTotalProjects(0);
            dto.setTotalViews(0);
            dto.setAverageRating(0.0);
            dto.setSoldProjectsCount(0);
            dto.setTotalSoldAmount(BigDecimal.ZERO);
            dto.setAverageSoldPrice(BigDecimal.ZERO);
            dto.setTotalApplications(0);
            dto.setPendingApplications(0);
            dto.setApprovedApplications(0);
            dto.setRejectedApplications(0);
            dto.setConversionRate(0.0);
            return dto;
        }

        dto.setTotalProjects(projects.size());

        long totalViews = projects.stream()
                .map(Project::getViewCount)
                .filter(Objects::nonNull)
                .mapToLong(Long::longValue)
                .sum();
        dto.setTotalViews(totalViews);

        double averageRating = projects.stream()
                .flatMap(p -> p.getReviews().stream())
                .mapToDouble(Review::getRating)
                .average()
                .orElse(0.0);
        dto.setAverageRating(averageRating);

        List<Project> soldProjects = projects.stream()
                .filter(p -> p.getStatus() == ProjectStatus.SOLD)
                .toList();

        dto.setProjectsUnderConstruction(projects.stream()
                .filter(p -> p.getStatus() == ProjectStatus.UNDER_CONSTRUCTION)
                .count());

        dto.setSoldProjectsCount(soldProjects.size());

        BigDecimal totalSoldAmount = soldProjects.stream()
                .map(Project::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        dto.setTotalSoldAmount(totalSoldAmount);

        if (!soldProjects.isEmpty()) {
            dto.setAverageSoldPrice(totalSoldAmount.divide(new BigDecimal(soldProjects.size()), 2, RoundingMode.HALF_UP));
        } else {
            dto.setAverageSoldPrice(BigDecimal.ZERO);
        }

        List<Application> allApplications = projects.stream()
                .flatMap(p -> p.getApplications().stream())
                .toList();

        dto.setTotalApplications(allApplications.size());
        dto.setPendingApplications(allApplications.stream().filter(a -> a.getStatus() == ApplicationStatus.PENDING).count());
        dto.setApprovedApplications(allApplications.stream().filter(a -> a.getStatus() == ApplicationStatus.APPROVED).count());
        dto.setRejectedApplications(allApplications.stream().filter(a -> a.getStatus() == ApplicationStatus.REJECTED).count());
        dto.setClosedApplications(allApplications.stream().filter(a -> a.getStatus() == ApplicationStatus.CLOSED).count());

        Optional<Project> mostViewedProject = projects.stream()
                .filter(p -> p.getViewCount() != null)
                .max(Comparator.comparing(Project::getViewCount));

        if (mostViewedProject.isPresent()) {
            dto.setMostViewedProjectTitle(mostViewedProject.get().getTitle());
            dto.setMostViewedProjectViews(mostViewedProject.get().getViewCount());
        }

        if (totalViews > 0) {
            dto.setConversionRate((double) allApplications.size() / totalViews * 100);
        } else {
            dto.setConversionRate(0.0);
        }

        return dto;
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Пользователь не аутентифицирован"));
    }
}