package com.project.Houses.dto.content;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SiteContentDto {
    @NotBlank
    private String id;
    @NotBlank
    private String content;
}