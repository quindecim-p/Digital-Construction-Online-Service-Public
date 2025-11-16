package com.project.Houses.dto.project;

import com.project.Houses.enums.ProjectStatus;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class ProjectUpdateDto {

    @NotBlank(message = "Название не может быть пустым")
    private String title;

    @NotBlank(message = "Описание не может быть пустым")
    private String description;

    @NotBlank(message = "Адрес не может быть пустым")
    private String address;

    private Double latitude;
    private Double longitude;

    @NotNull(message = "Цена не может быть пустой")
    @DecimalMin(value = "0.0", inclusive = false)
    private BigDecimal price;

    @NotNull(message = "Площадь дома не может быть пустой")
    @Positive
    private Double houseArea;

    @PositiveOrZero
    private Double plotArea;

    @NotNull(message = "Количество комнат не может быть пустым")
    @Min(value = 1)
    private Integer roomCount;

    @Min(value = 1)
    private Integer floorCount;

    @NotNull(message = "Статус проекта не может быть пустым")
    private ProjectStatus status;

    private List<Long> imagesToDelete;
}