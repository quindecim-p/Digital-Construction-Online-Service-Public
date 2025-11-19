package com.project.Houses.dto.project;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProjectMapDto {
    private Long id;
    private String title;
    private String address;
    private BigDecimal price;
    private Double latitude;
    private Double longitude;
    private String primaryImageUrl;
}