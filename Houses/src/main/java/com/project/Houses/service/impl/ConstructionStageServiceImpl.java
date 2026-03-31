package com.project.Houses.service.impl;

import com.project.Houses.dto.stage.ConstructionStageCreateDto;
import com.project.Houses.dto.stage.ConstructionStageDto;
import com.project.Houses.dto.stage.StageExpenseDto;
import com.project.Houses.entity.ConstructionStage;
import com.project.Houses.entity.Project;
import com.project.Houses.entity.StageExpense;
import com.project.Houses.entity.User;
import com.project.Houses.enums.StageStatus;
import com.project.Houses.repository.ConstructionStageRepository;
import com.project.Houses.repository.ProjectRepository;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.ConstructionStageService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ConstructionStageServiceImpl implements ConstructionStageService {

    private final ConstructionStageRepository stageRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional(readOnly = true)
    public List<ConstructionStageDto> getStagesByProjectId(Long projectId) {
        return stageRepository.findAllByProjectIdOrderByStartDateAsc(projectId)
                .stream()
                .map(stage -> modelMapper.map(stage, ConstructionStageDto.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ConstructionStageDto addStage(Long projectId, ConstructionStageCreateDto dto) {
        User seller = getCurrentUser();
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("Проект не найден"));

        if (!project.getSeller().getId().equals(seller.getId())) {
            throw new AccessDeniedException("Только подрядчик может добавлять этапы");
        }

        if (dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new IllegalArgumentException("Дата окончания не может быть раньше даты начала");
        }

        ConstructionStage stage = modelMapper.map(dto, ConstructionStage.class);
        stage.setProject(project);
        stage.setStatus(StageStatus.PLANNED);

        ConstructionStage savedStage = stageRepository.save(stage);
        return modelMapper.map(savedStage, ConstructionStageDto.class);
    }

    @Override
    @Transactional
    public void deleteStage(Long stageId) {
        User seller = getCurrentUser();
        ConstructionStage stage = stageRepository.findById(stageId)
                .orElseThrow(() -> new EntityNotFoundException("Этап не найден"));

        if (!stage.getProject().getSeller().getId().equals(seller.getId())) {
            throw new AccessDeniedException("Только подрядчик может удалять этапы");
        }
        stageRepository.delete(stage);
    }

    @Override
    @Transactional
    public ConstructionStageDto updateStageStatus(Long stageId, StageStatus newStatus) {
        User seller = getCurrentUser();
        ConstructionStage stage = stageRepository.findById(stageId)
                .orElseThrow(() -> new EntityNotFoundException("Этап не найден"));

        if (!stage.getProject().getSeller().getId().equals(seller.getId())) {
            throw new AccessDeniedException("Только подрядчик может менять статус");
        }

        stage.setStatus(newStatus);
        ConstructionStage savedStage = stageRepository.save(stage);
        return modelMapper.map(savedStage, ConstructionStageDto.class);
    }

    private final com.project.Houses.repository.StageExpenseRepository expenseRepository;

    @Override
    @Transactional
    public StageExpenseDto addExpense(Long stageId, StageExpenseDto dto) {
        User seller = getCurrentUser();
        ConstructionStage stage = stageRepository.findById(stageId)
                .orElseThrow(() -> new EntityNotFoundException("Этап не найден"));

        if (!stage.getProject().getSeller().getId().equals(seller.getId())) {
            throw new AccessDeniedException("Только подрядчик может добавлять расходы");
        }

        StageExpense expense = modelMapper.map(dto, StageExpense.class);
        expense.setStage(stage);

        StageExpense savedExpense = expenseRepository.save(expense);
        return modelMapper.map(savedExpense, StageExpenseDto.class);
    }

    @Override
    @Transactional
    public void deleteExpense(Long expenseId) {
        User seller = getCurrentUser();
        StageExpense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new EntityNotFoundException("Расход не найден"));

        if (!expense.getStage().getProject().getSeller().getId().equals(seller.getId())) {
            throw new AccessDeniedException("Доступ запрещен");
        }
        expenseRepository.delete(expense);
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Пользователь не найден"));
    }
}