package com.project.Houses.dto.content;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FaqDto {
    private Long id;
    @NotBlank
    private String question;
    @NotBlank
    private String answer;
    private int displayOrder;
}