package com.project.Houses.dto.user;

import lombok.Data;

@Data
public class SellerContactDto {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String companyName;
}