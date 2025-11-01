package com.project.Houses.dto.mortgage;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class MortgageRequestCreateDto {

    @NotNull(message = "ID проекта не может быть пустым")
    private Long projectId;

    @NotNull(message = "Сумма запроса не может быть пустой")
    @DecimalMin(value = "1000.0", message = "Сумма ипотеки должна быть не менее 1000")
    private BigDecimal requestedAmount;

    @NotNull(message = "Срок кредита не может быть пустым")
    @Min(value = 1, message = "Минимальный срок кредита - 1 год")
    private Integer loanTermYears;
}