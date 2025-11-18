package com.project.Houses.controller;

import com.project.Houses.dto.application.ApplicationCreateDto;
import com.project.Houses.service.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping("/project/{projectId}")
    @PreAuthorize("hasRole('BUYER')")
    public ResponseEntity<Long> createApplication(
            @PathVariable Long projectId,
            @Valid @RequestBody ApplicationCreateDto applicationDto) {
        Long applicationId = applicationService.createApplication(projectId, applicationDto);
        return new ResponseEntity<>(applicationId, HttpStatus.CREATED);
    }
}