package com.project.Houses.service.impl;

import com.project.Houses.dto.chat.DealInfoDto;
import com.project.Houses.dto.user.UserProfileDto;
import com.project.Houses.entity.Application;
import com.project.Houses.entity.Project;
import com.project.Houses.entity.User;
import com.project.Houses.enums.ApplicationStatus;
import com.project.Houses.enums.DealCloseReason;
import com.project.Houses.enums.ProjectStatus;
import com.project.Houses.repository.ApplicationRepository;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.DealService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DealServiceImpl implements DealService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional(readOnly = true)
    public DealInfoDto getDealInfo(UUID chatId) {
        User currentUser = getCurrentUser();
        Application app = applicationRepository.findByChatId(chatId)
                .orElseThrow(() -> new EntityNotFoundException("Сделка не найдена"));

        boolean isBuyer = app.getBuyer().getId().equals(currentUser.getId());
        boolean isSeller = app.getProject().getSeller().getId().equals(currentUser.getId());

        if (!isBuyer && !isSeller) {
            throw new AccessDeniedException("У вас нет доступа к этой сделке.");
        }

        DealInfoDto dto = new DealInfoDto();

        dto.setStatus(app.getStatus());

        DealInfoDto.ProjectInfo projectInfo = modelMapper.map(app.getProject(), DealInfoDto.ProjectInfo.class);

        if (app.getClosedBy() != null) {
            dto.setClosedById(app.getClosedBy().getId());
        }

        dto.setProject(projectInfo);

        UserProfileDto buyerDto = modelMapper.map(app.getBuyer(), UserProfileDto.class);
        dto.setBuyer(buyerDto);

        UserProfileDto sellerDto = modelMapper.map(app.getProject().getSeller(), UserProfileDto.class);
        dto.setSeller(sellerDto);

        return dto;
    }

    @Override
    @Transactional
    public void closeDeal(UUID chatId, DealCloseReason reason) {
        User currentUser = getCurrentUser();
        Application app = applicationRepository.findByChatId(chatId)
                .orElseThrow(() -> new EntityNotFoundException("Сделка не найдена"));

        boolean isBuyer = app.getBuyer().getId().equals(currentUser.getId());
        boolean isSeller = app.getProject().getSeller().getId().equals(currentUser.getId());
        if (!isBuyer && !isSeller) {
            throw new AccessDeniedException("У вас нет доступа к этой сделке.");
        }

        if (app.getStatus() != ApplicationStatus.APPROVED) {
            throw new IllegalStateException("Закрыть можно только активную сделку.");
        }

        app.setStatus(ApplicationStatus.CLOSED);
        app.setClosedBy(currentUser);
        app.setCloseReason(reason);

        if (reason == DealCloseReason.SUCCESS_SOLD) {
            Project project = app.getProject();
            project.setStatus(ProjectStatus.SOLD);
        }

        applicationRepository.save(app);
    }

    @Override
    @Transactional
    public void reopenDeal(UUID chatId) {
        User currentUser = getCurrentUser();
        Application app = applicationRepository.findByChatId(chatId)
                .orElseThrow(() -> new EntityNotFoundException("Сделка не найдена"));

        if (app.getStatus() != ApplicationStatus.CLOSED) {
            throw new IllegalStateException("Открыть можно только закрытую сделку.");
        }

        if (app.getClosedBy() == null || !app.getClosedBy().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("Вы не можете открыть эту сделку.");
        }

        app.setStatus(ApplicationStatus.APPROVED);
        app.setClosedBy(null);
        applicationRepository.save(app);
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Пользователь не аутентифицирован"));
    }
}