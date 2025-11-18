package com.project.Houses.dto.review;

import com.project.Houses.dto.user.UserSummaryDto;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ReviewDto {
    private Long id;
    private String text;
    private int rating;
    private LocalDateTime createdAt;
    private UserSummaryDto author;
}