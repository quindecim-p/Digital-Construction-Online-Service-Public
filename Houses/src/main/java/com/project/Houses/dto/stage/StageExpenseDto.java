package com.project.Houses.dto.stage;

import com.project.Houses.enums.ExpenseType;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class StageExpenseDto {
    private Long id;
    private String title;
    private ExpenseType expenseType;
    private BigDecimal amount;
}