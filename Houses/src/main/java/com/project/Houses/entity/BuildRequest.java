package com.project.Houses.entity;

import com.project.Houses.enums.BuildRequestStatus;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "build_requests")
@Data
public class BuildRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "buyer_id", nullable = false)
    private User buyer;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String address;
    private BigDecimal budget;
    private Double houseArea;
    private Double plotArea;
    private Integer roomCount;
    private Integer floorCount;

    @Column(columnDefinition = "TEXT")
    private String buyerComment;

    @Enumerated(EnumType.STRING)
    private BuildRequestStatus status;

    private String referenceImageUrl;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}