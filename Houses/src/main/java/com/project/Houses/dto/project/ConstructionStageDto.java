package com.project.Houses.dto.project;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class ConstructionStageDto {
    private Long id;
    private String status;
    private LocalDate actualEndDate;

    @NotBlank(message = "Название этапа не может быть пустым")
    private String name;

    @NotBlank(message = "Описание этапа не может быть пустым")
    private String description;

    @NotNull(message = "Планируемая дата начала не может быть пустой")
    @FutureOrPresent(message = "Планируемая дата начала не может быть в прошлом")
    private LocalDate plannedStartDate;

    @NotNull(message = "Планируемая дата окончания не может быть пустой")
    @FutureOrPresent(message = "Планируемая дата окончания не может быть в прошлом")
    private LocalDate plannedEndDate;

    private List<StagePhotoDto> photos;
}