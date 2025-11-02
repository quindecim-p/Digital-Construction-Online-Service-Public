package com.project.Houses.dto.user;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserProfileDto {
    private String login;
    private String email;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String companyName;
    private String realtorInfo;
    private String role;
}