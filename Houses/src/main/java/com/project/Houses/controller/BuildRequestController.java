package com.project.Houses.controller;

import com.project.Houses.dto.buildrequest.BuildRequestCreateDto;
import com.project.Houses.dto.buildrequest.BuildRequestDto;
import com.project.Houses.service.BuildRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URI;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/build-requests")
@RequiredArgsConstructor
public class BuildRequestController {

    private final BuildRequestService buildRequestService;

    @PostMapping(consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('ROLE_BUYER')")
    public ResponseEntity<Void> createRequest(
            @Valid @ModelAttribute BuildRequestCreateDto dto,
            @RequestPart(value = "image", required = false) MultipartFile image) {

        Long requestId = buildRequestService.createRequest(dto, image);
        return ResponseEntity.created(URI.create("/api/build-requests/" + requestId)).build();
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<List<BuildRequestDto>> getPendingRequests() {
        return ResponseEntity.ok(buildRequestService.getPendingRequests());
    }

    @GetMapping("/my")
    @PreAuthorize("hasAuthority('ROLE_BUYER')")
    public ResponseEntity<List<BuildRequestDto>> getMyRequests() {
        return ResponseEntity.ok(buildRequestService.getMyRequests());
    }

    @PostMapping("/{id}/accept")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<Map<String, UUID>> acceptRequest(@PathVariable Long id) {
        UUID chatId = buildRequestService.acceptRequest(id);

        Map<String, UUID> response = new HashMap<>();
        response.put("chatId", chatId);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('ROLE_BUYER')")
    public ResponseEntity<Void> cancelRequest(@PathVariable Long id) {
        buildRequestService.cancelRequest(id);
        return ResponseEntity.ok().build();
    }
}