package com.project.Houses.controller;

import com.project.Houses.dto.content.FaqDto;
import com.project.Houses.dto.content.SiteContentDto;
import com.project.Houses.service.ContentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/content")
@RequiredArgsConstructor
public class ContentController {

    private final ContentService contentService;

    @GetMapping("/faq")
    public ResponseEntity<List<FaqDto>> getFaq() {
        return ResponseEntity.ok(contentService.getFaqItems());
    }

    @GetMapping("/contacts")
    public ResponseEntity<Map<String, String>> getContacts() {
        return ResponseEntity.ok(contentService.getContacts());
    }

    @PutMapping("/faq")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<FaqDto>> updateFaq(@RequestBody List<FaqDto> faqDtos) {
        return ResponseEntity.ok(contentService.updateFaqItems(faqDtos));
    }

    @PutMapping("/site-content")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<SiteContentDto> updateSiteContent(@Valid @RequestBody SiteContentDto contentDto) {
        return ResponseEntity.ok(contentService.updateContent(contentDto));
    }
}