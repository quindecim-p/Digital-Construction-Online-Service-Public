package com.project.Houses.controller;

import com.project.Houses.dto.review.ReviewCreateDto;
import com.project.Houses.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping("/project/{projectId}")
    @PreAuthorize("hasAuthority('ROLE_BUYER')")
    public ResponseEntity<Void> createReview(
            @PathVariable Long projectId,
            @Valid @RequestBody ReviewCreateDto reviewDto) {
        reviewService.createReview(projectId, reviewDto);
        return new ResponseEntity<>(HttpStatus.CREATED);
    }
}