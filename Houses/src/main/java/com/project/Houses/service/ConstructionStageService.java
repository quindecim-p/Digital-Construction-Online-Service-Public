package com.project.Houses.service;

import com.project.Houses.dto.stage.ConstructionStageCreateDto;
import com.project.Houses.dto.stage.ConstructionStageDto;
import com.project.Houses.dto.stage.StageExpenseDto;
import com.project.Houses.enums.StageStatus;

import java.util.List;

public interface ConstructionStageService {
    List<ConstructionStageDto> getStagesByProjectId(Long projectId);
    ConstructionStageDto addStage(Long projectId, ConstructionStageCreateDto dto);
    void deleteStage(Long stageId);
    ConstructionStageDto updateStageStatus(Long stageId, StageStatus newStatus);
    StageExpenseDto addExpense(Long stageId, StageExpenseDto dto);
    void deleteExpense(Long expenseId);
}