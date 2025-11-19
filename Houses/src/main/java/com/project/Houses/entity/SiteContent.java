package com.project.Houses.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "site_content")
public class SiteContent {
    @Id
    @Column(length = 50)
    private String id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;
}