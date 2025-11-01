package com.project.Houses.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.ToString;

@Data
@Entity
@Table(name = "personal_data")
public class PersonalData {

    @Id
    private Long id;

    private String firstName;
    private String lastName;
    private String phoneNumber;

    private String companyName;
    @Column(columnDefinition = "TEXT")
    private String realtorInfo;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "id")
    @ToString.Exclude
    private User user;
}