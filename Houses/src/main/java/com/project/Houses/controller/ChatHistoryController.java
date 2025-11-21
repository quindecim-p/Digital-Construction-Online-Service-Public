package com.project.Houses.controller;

import com.project.Houses.dto.chat.ChatListItemDto;
import com.project.Houses.dto.chat.MessageDto;
import com.project.Houses.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
class ChatHistoryController {

    private final ChatService chatService;

    @GetMapping("/my-list")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<ChatListItemDto>> getMyChatList(
            Principal principal,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long projectId
    ) {
        return ResponseEntity.ok(chatService.getMyChats(principal, search, projectId));
    }

    @GetMapping("/{chatId}/history")
    public ResponseEntity<List<MessageDto>> getChatHistory(@PathVariable String chatId, Principal principal) {
        return ResponseEntity.ok(chatService.getMessages(chatId, principal));
    }
}
