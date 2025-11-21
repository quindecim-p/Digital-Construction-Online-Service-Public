package com.project.Houses.controller;

import com.project.Houses.dto.application.ApplicationSellerDto;
import com.project.Houses.dto.application.StatusUpdateDto;
import com.project.Houses.dto.stats.SellerStatisticsDto;
import com.project.Houses.enums.ApplicationStatus;
import com.project.Houses.service.SellerService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/seller")
@PreAuthorize("hasAuthority('ROLE_SELLER')")
@RequiredArgsConstructor
public class SellerController {

    private final SellerService sellerService;

    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationSellerDto>> getApplications(
            @RequestParam(defaultValue = "PENDING") ApplicationStatus status,
            @RequestParam(required = false) Long projectId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "submittedAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction
    ) {
        return ResponseEntity.ok(sellerService.getMyApplications(status, projectId, search, sortBy, direction));
    }

    @PutMapping("/applications/{id}/status")
    public ResponseEntity<Void> updateApplicationStatus(@PathVariable Long id, @RequestBody StatusUpdateDto dto) {
        sellerService.updateApplicationStatus(id, dto.getStatus());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/statistics")
    public ResponseEntity<SellerStatisticsDto> getStatistics() {
        return ResponseEntity.ok(sellerService.getSellerStatistics());
    }
}