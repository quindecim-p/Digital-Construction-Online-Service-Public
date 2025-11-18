package com.project.Houses.service;

import com.project.Houses.dto.review.ReviewCreateDto;

public interface ReviewService {
    void createReview(Long projectId, ReviewCreateDto reviewDto);
}