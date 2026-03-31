package com.project.Houses.entity;

import com.project.Houses.enums.StageStatus;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;

@Entity
@Table(name = "construction_stages")
@Data
public class ConstructionStage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    private String title;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal materialCost;
    private BigDecimal workCost;

    @Enumerated(EnumType.STRING)
    private StageStatus status;

    @OneToMany(mappedBy = "stage", cascade = CascadeType.ALL, orphanRemoval = true)
    private java.util.List<StageExpense> expenses = new ArrayList<>();
}