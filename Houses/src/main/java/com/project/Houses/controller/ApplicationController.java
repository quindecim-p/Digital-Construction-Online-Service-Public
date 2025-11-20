package com.project.Houses.controller;

import com.project.Houses.dto.application.ApplicationBuyerDto;
import com.project.Houses.dto.application.ApplicationCreateDto;
import com.project.Houses.enums.ApplicationStatus;
import com.project.Houses.service.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping("/project/{projectId}")
    @PreAuthorize("hasAuthority('ROLE_BUYER')")
    public ResponseEntity<Void> createApplication(
            @PathVariable Long projectId,
            @Valid @RequestBody ApplicationCreateDto applicationDto
    ) {
        Long applicationId = applicationService.createApplication(projectId, applicationDto);
        return ResponseEntity.created(URI.create("/api/applications/" + applicationId)).build();
    }

    @GetMapping("/my")
    @PreAuthorize("hasAuthority('ROLE_BUYER')")
    public ResponseEntity<List<ApplicationBuyerDto>> getMyApplications(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(defaultValue = "submittedAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction
    ) {
        List<ApplicationBuyerDto> applications = applicationService.getMyApplications(search, status, sortBy, direction);
        return ResponseEntity.ok(applications);
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('ROLE_BUYER')")
    public ResponseEntity<Void> cancelMyApplication(@PathVariable("id") Long id) {
        applicationService.cancelMyApplication(id);
        return ResponseEntity.ok().build();
    }
}