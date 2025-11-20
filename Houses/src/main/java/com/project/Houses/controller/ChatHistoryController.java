package com.project.Houses.controller;

import com.project.Houses.dto.chat.MessageDto;
import com.project.Houses.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
class ChatHistoryController {

    private final ChatService chatService;

    @GetMapping("/{chatId}/history")
    public ResponseEntity<List<MessageDto>> getChatHistory(@PathVariable String chatId, Principal principal) {
        return ResponseEntity.ok(chatService.getMessages(chatId, principal));
    }
}
