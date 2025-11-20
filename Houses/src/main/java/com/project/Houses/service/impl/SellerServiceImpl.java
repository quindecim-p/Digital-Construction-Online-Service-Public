package com.project.Houses.service.impl;

import com.project.Houses.dto.application.ApplicationSellerDto;
import com.project.Houses.entity.Application;
import com.project.Houses.entity.PersonalData;
import com.project.Houses.entity.User;
import com.project.Houses.enums.ApplicationStatus;
import com.project.Houses.repository.ApplicationRepository;
import com.project.Houses.repository.UserRepository;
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

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SellerServiceImpl implements SellerService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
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
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Пользователь не аутентифицирован"));
    }
}