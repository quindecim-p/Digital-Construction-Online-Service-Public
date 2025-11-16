package com.project.Houses.dto.project;

import com.project.Houses.enums.ProjectStatus;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProjectCreateDto {

    @NotBlank(message = "Название не может быть пустым")
    @Size(max = 255, message = "Название не должно превышать 255 символов")
    private String title;

    @NotBlank(message = "Описание не может быть пустым")
    private String description;

    @NotBlank(message = "Адрес не может быть пустым")
    private String address;

    private Double latitude;
    private Double longitude;

    @NotNull(message = "Цена не может быть пустой")
    @DecimalMin(value = "0.0", inclusive = false, message = "Цена должна быть больше 0")
    private BigDecimal price;

    @NotNull(message = "Площадь дома не может быть пустой")
    @Positive(message = "Площадь дома должна быть положительным числом")
    private Double houseArea;

    @PositiveOrZero(message = "Площадь участка не может быть отрицательной")
    private Double plotArea;

    @NotNull(message = "Количество комнат не может быть пустым")
    @Min(value = 1, message = "Должна быть хотя бы одна комната")
    private Integer roomCount;

    @Min(value = 1, message = "Должен быть хотя бы один этаж")
    private Integer floorCount;

    @NotNull(message = "Статус проекта не может быть пустым")
    private ProjectStatus status;
}