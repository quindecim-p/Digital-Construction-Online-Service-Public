package com.project.Houses.service.impl;

import com.project.Houses.dto.buildrequest.BuildRequestCreateDto;
import com.project.Houses.dto.buildrequest.BuildRequestDto;
import com.project.Houses.entity.Application;
import com.project.Houses.entity.BuildRequest;
import com.project.Houses.entity.Project;
import com.project.Houses.entity.User;
import com.project.Houses.enums.ApplicationStatus;
import com.project.Houses.enums.BuildRequestStatus;
import com.project.Houses.enums.ProjectStatus;
import com.project.Houses.repository.*;
import com.project.Houses.service.BuildRequestService;
import com.project.Houses.service.FileStorageService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BuildRequestServiceImpl implements BuildRequestService {

    private final BuildRequestRepository buildRequestRepository;
    private final ProjectRepository projectRepository;
    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final FileStorageService fileStorageService;
    private final ProjectImageRepository projectImageRepository;

    @Override
    @Transactional
    public Long createRequest(BuildRequestCreateDto dto, MultipartFile image) {
        User buyer = getCurrentUser();
        BuildRequest request = modelMapper.map(dto, BuildRequest.class);
        request.setBuyer(buyer);
        request.setStatus(BuildRequestStatus.PENDING);

        if (image != null && !image.isEmpty()) {
            String fileName = fileStorageService.storeFile(image);
            request.setReferenceImageUrl("/uploads/" + fileName);
        }

        BuildRequest savedRequest = buildRequestRepository.save(request);
        return savedRequest.getId();
    }

    @Override
    @Transactional(readOnly = true)
    public List<BuildRequestDto> getPendingRequests() {
        List<BuildRequest> requests = buildRequestRepository.findAllByStatusOrderByCreatedAtDesc(BuildRequestStatus.PENDING);
        return requests.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BuildRequestDto> getMyRequests() {
        User buyer = getCurrentUser();
        List<BuildRequest> requests = buildRequestRepository.findAllByBuyerIdOrderByCreatedAtDesc(buyer.getId());
        return requests.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UUID acceptRequest(Long requestId) {
        User seller = getCurrentUser();

        BuildRequest request = buildRequestRepository.findById(requestId)
                .orElseThrow(() -> new EntityNotFoundException("Заявка не найдена"));

        if (request.getStatus() != BuildRequestStatus.PENDING) {
            throw new IllegalStateException("Эта заявка уже взята в работу или отменена.");
        }

        Project newProject = getProject(seller, request);

        Project savedProject = projectRepository.save(newProject);

        if (request.getReferenceImageUrl() != null) {
            com.project.Houses.entity.ProjectImage image = new com.project.Houses.entity.ProjectImage();
            image.setProject(savedProject);
            image.setImageUrl(request.getReferenceImageUrl());
            projectImageRepository.save(image);
        }

        Application application = new Application();
        application.setBuyer(request.getBuyer());
        application.setProject(savedProject);
        application.setStatus(ApplicationStatus.APPROVED);
        application.setSubmittedAt(LocalDateTime.now());
        application.setBuyerComment(request.getBuyerComment());

        UUID chatId = UUID.randomUUID();
        application.setChatId(chatId);

        applicationRepository.save(application);

        request.setStatus(BuildRequestStatus.ACCEPTED);
        buildRequestRepository.save(request);

        return chatId;
    }

    private static Project getProject(User seller, BuildRequest request) {
        Project newProject = new Project();
        newProject.setSeller(seller);
        newProject.setTitle("Индивидуальный проект: " + request.getTitle());
        newProject.setDescription("Проект создан на основе заявки клиента.\n" +
                (request.getDescription() != null ? request.getDescription() : ""));
        newProject.setAddress(request.getAddress());
        newProject.setPrice(request.getBudget());
        newProject.setHouseArea(request.getHouseArea());
        newProject.setPlotArea(request.getPlotArea());
        newProject.setRoomCount(request.getRoomCount());
        newProject.setFloorCount(request.getFloorCount() != null ? request.getFloorCount() : 1);
        newProject.setStatus(ProjectStatus.UNDER_CONSTRUCTION);
        newProject.setViewCount(0L);
        return newProject;
    }

    @Override
    @Transactional
    public void cancelRequest(Long requestId) {
        User buyer = getCurrentUser();
        BuildRequest request = buildRequestRepository.findById(requestId)
                .orElseThrow(() -> new EntityNotFoundException("Заявка не найдена"));

        if (!request.getBuyer().getId().equals(buyer.getId())) {
            throw new AccessDeniedException("Вы не можете отменить чужую заявку.");
        }

        if (request.getStatus() != BuildRequestStatus.PENDING) {
            throw new IllegalStateException("Нельзя отменить заявку, которая уже в работе.");
        }

        request.setStatus(BuildRequestStatus.CANCELLED);
        buildRequestRepository.save(request);
    }

    private BuildRequestDto mapToDto(BuildRequest request) {
        BuildRequestDto dto = modelMapper.map(request, BuildRequestDto.class);
        if (request.getBuyer().getPersonalData() != null) {
            dto.setBuyerFullName(request.getBuyer().getPersonalData().getFirstName() + " " +
                    request.getBuyer().getPersonalData().getLastName());
            dto.setBuyerPhone(request.getBuyer().getPersonalData().getPhoneNumber());
        }
        return dto;
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Пользователь не найден"));
    }
}