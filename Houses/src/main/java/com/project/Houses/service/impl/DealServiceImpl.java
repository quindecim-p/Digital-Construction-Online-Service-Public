package com.project.Houses.service.impl;

import com.project.Houses.dto.chat.DealInfoDto;
import com.project.Houses.dto.user.UserProfileDto;
import com.project.Houses.entity.Application;
import com.project.Houses.entity.User;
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

        DealInfoDto.ProjectInfo projectInfo = modelMapper.map(app.getProject(), DealInfoDto.ProjectInfo.class);
        dto.setProject(projectInfo);

        UserProfileDto buyerDto = modelMapper.map(app.getBuyer(), UserProfileDto.class);
        dto.setBuyer(buyerDto);

        UserProfileDto sellerDto = modelMapper.map(app.getProject().getSeller(), UserProfileDto.class);
        dto.setSeller(sellerDto);

        return dto;
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Пользователь не аутентифицирован"));
    }
}