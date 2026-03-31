package com.project.Houses.controller;

import com.project.Houses.dto.stage.ConstructionStageCreateDto;
import com.project.Houses.dto.stage.ConstructionStageDto;
import com.project.Houses.enums.StageStatus;
import com.project.Houses.service.ConstructionStageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stages")
@RequiredArgsConstructor
public class ConstructionStageController {

    private final ConstructionStageService stageService;

    @GetMapping("/project/{projectId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<ConstructionStageDto>> getStages(@PathVariable Long projectId) {
        return ResponseEntity.ok(stageService.getStagesByProjectId(projectId));
    }

    @PostMapping("/project/{projectId}")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<ConstructionStageDto> addStage(
            @PathVariable Long projectId,
            @Valid @RequestBody ConstructionStageCreateDto dto) {
        return ResponseEntity.ok(stageService.addStage(projectId, dto));
    }

    @PutMapping("/{stageId}/status")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<ConstructionStageDto> updateStatus(
            @PathVariable Long stageId,
            @RequestParam StageStatus status) {
        return ResponseEntity.ok(stageService.updateStageStatus(stageId, status));
    }

    @DeleteMapping("/{stageId}")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<Void> deleteStage(@PathVariable Long stageId) {
        stageService.deleteStage(stageId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{stageId}/expenses")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<com.project.Houses.dto.stage.StageExpenseDto> addExpense(
            @PathVariable Long stageId,
            @RequestBody com.project.Houses.dto.stage.StageExpenseDto dto) {
        return ResponseEntity.ok(stageService.addExpense(stageId, dto));
    }

    @DeleteMapping("/expenses/{expenseId}")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<Void> deleteExpense(@PathVariable Long expenseId) {
        stageService.deleteExpense(expenseId);
        return ResponseEntity.ok().build();
    }
}