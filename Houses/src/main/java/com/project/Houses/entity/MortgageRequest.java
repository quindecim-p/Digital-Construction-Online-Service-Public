package com.project.Houses.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "mortgage_requests")
public class MortgageRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id")
    private Project project;

    private BigDecimal requestedAmount;
    private Integer loanTermYears;

    private String status;
    private LocalDateTime requestDate;

    @PrePersist
    protected void onPersist() {
        this.requestDate = LocalDateTime.now();
    }

}