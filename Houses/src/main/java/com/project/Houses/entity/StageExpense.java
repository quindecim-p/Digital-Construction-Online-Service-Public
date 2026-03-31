package com.project.Houses.entity;

import com.project.Houses.enums.ExpenseType;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "stage_expenses")
@Data
public class StageExpense {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "stage_id", nullable = false)
    private ConstructionStage stage;

    private String title;

    @Enumerated(EnumType.STRING)
    private ExpenseType expenseType;

    private BigDecimal amount;
}