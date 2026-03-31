package com.project.Houses.dto.stage;

import com.project.Houses.enums.StageStatus;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class ConstructionStageDto {
    private Long id;
    private Long projectId;
    private String title;
    private LocalDate startDate;
    private LocalDate endDate;
    private List<StageExpenseDto> expenses;
    private StageStatus status;
}