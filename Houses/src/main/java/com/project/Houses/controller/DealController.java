package com.project.Houses.controller;

import com.project.Houses.dto.chat.DealInfoDto;
import com.project.Houses.enums.DealCloseReason;
import com.project.Houses.service.DealService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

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

    @PutMapping("/{chatId}/close")
    public ResponseEntity<Void> closeDeal(
            @PathVariable UUID chatId,
            @RequestParam DealCloseReason reason) {
        dealService.closeDeal(chatId, reason);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{chatId}/reopen")
    public ResponseEntity<Void> reopenDeal(@PathVariable UUID chatId) {
        dealService.reopenDeal(chatId);
        return ResponseEntity.ok().build();
    }

}
