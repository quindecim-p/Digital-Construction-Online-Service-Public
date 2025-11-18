package com.project.Houses.dto.project;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.project.Houses.dto.comment.CommentDto;
import com.project.Houses.dto.review.ReviewDto;
import com.project.Houses.dto.user.SellerContactDto;
import com.project.Houses.enums.ProjectStatus;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ProjectDetailsDto {
    private Long id;
    private String title;
    private String description;
    private String address;
    private Double latitude;
    private Double longitude;
    private BigDecimal price;
    private Double houseArea;
    private Double plotArea;
    private Integer roomCount;
    private Integer floorCount;
    private ProjectStatus status;
    private LocalDateTime createdAt;
    private Long viewCount;

    private SellerContactDto seller;

    private List<ProjectImageDto> images;
    private List<CommentDto> comments;
    private List<ReviewDto> reviews;

    @JsonProperty("isOwner")
    private boolean isOwner;

    @JsonProperty("isFavorite")
    private boolean isFavorite;
}