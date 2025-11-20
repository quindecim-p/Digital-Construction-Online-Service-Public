package com.project.Houses.controller;

import com.project.Houses.dto.chat.DealInfoDto;
import com.project.Houses.service.DealService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/deal")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class DealController {

    private final DealService dealService;

    @GetMapping("/{chatId}")
    public ResponseEntity<DealInfoDto> getDealInfo(@PathVariable UUID chatId) {
        return ResponseEntity.ok(dealService.getDealInfo(chatId));
    }
}
