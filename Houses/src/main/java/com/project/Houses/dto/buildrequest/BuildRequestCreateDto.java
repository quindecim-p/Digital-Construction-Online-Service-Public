package com.project.Houses.dto.buildrequest;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class BuildRequestCreateDto {

    @NotBlank(message = "Укажите желаемое название или тип дома")
    private String title;

    private String description;

    @NotBlank(message = "Укажите желаемый регион или адрес")
    private String address;

    @NotNull(message = "Укажите ваш бюджет")
    @Positive(message = "Бюджет должен быть больше 0")
    private BigDecimal budget;

    @NotNull(message = "Укажите желаемую площадь")
    @Positive
    private Double houseArea;

    private Double plotArea;

    @NotNull(message = "Укажите количество комнат")
    @Min(1)
    private Integer roomCount;

    private Integer floorCount;

    private String buyerComment;
}