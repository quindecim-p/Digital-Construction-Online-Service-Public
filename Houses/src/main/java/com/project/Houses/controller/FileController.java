package com.project.Houses.controller;

import com.project.Houses.dto.chat.MessageDto;
import com.project.Houses.service.ChatService;
import org.springframework.core.io.Resource;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@RestController
@RequestMapping("/api/files")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class FileController {

    private final ChatService chatService;

    @PostMapping("/upload/{chatId}")
    public ResponseEntity<Void> uploadFile(
            @PathVariable UUID chatId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "content", required = false) String content
    ) {
        chatService.sendMessageWithAttachment(chatId, file, content);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/download/{attachmentId}")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long attachmentId) {
        Resource resource = chatService.loadFileAsResource(attachmentId);
        String contentType = "application/octet-stream";
        String headerValue = "attachment; filename=\"" + resource.getFilename() + "\"";

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, headerValue)
                .body(resource);
    }
}