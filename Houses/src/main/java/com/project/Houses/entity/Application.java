package com.project.Houses.entity;

import com.project.Houses.enums.ApplicationStatus;
import com.project.Houses.enums.DealCloseReason;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Entity
@Table(name = "applications")
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "buyer_id")
    private User buyer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "closed_by_id")
    private User closedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id")
    private Project project;

    @Enumerated(EnumType.STRING)
    private ApplicationStatus status;

    private LocalDateTime submittedAt;

    @Column(columnDefinition = "TEXT")
    private String buyerComment;

    @Column(unique = true)
    private UUID chatId;

    private DealCloseReason closeReason;

    @PrePersist
    protected void onPersist() {
        this.submittedAt = LocalDateTime.now();
    }

}