package com.project.Houses.dto.project;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ProjectDto {
    private Long id;
    private String status;
    private LocalDateTime createdAt;
    private Long sellerId;

    @NotBlank(message = "Название проекта не может быть пустым")
    @Size(max = 255, message = "Название не должно превышать 255 символов")
    private String title;

    @NotBlank(message = "Описание не может быть пустым")
    private String description;

    @NotBlank(message = "Адрес не может быть пустым")
    private String address;

    private String mapCoordinates;

    @NotNull(message = "Цена не может быть пустой")
    @DecimalMin(value = "0.0", inclusive = false, message = "Цена должна быть больше нуля")
    private BigDecimal price;

    @NotNull(message = "Площадь не может быть пустой")
    @Min(value = 1, message = "Площадь должна быть больше 0")
    private Double area;

    @NotNull(message = "Количество комнат не может быть пустым")
    @Min(value = 1, message = "Должна быть хотя бы одна комната")
    private Integer roomCount;

    @NotNull(message = "Количество этажей не может быть пустым")
    @Min(value = 1, message = "Должен быть хотя бы один этаж")
    private Integer floorCount;

    private List<ProjectImageDto> images;
    private List<ConstructionStageDto> stages;
}