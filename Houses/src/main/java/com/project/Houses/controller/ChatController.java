package com.project.Houses.controller;

import com.project.Houses.dto.chat.MessageCreateDto;
import com.project.Houses.dto.chat.MessageDto;
import com.project.Houses.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chat/{chatId}")
    public void sendMessage(
            @DestinationVariable String chatId,
            @Payload @Valid MessageCreateDto dto,
            Principal principal
    ) {
        MessageDto savedMessage = chatService.sendMessage(chatId, dto.getContent(), principal.getName());
        messagingTemplate.convertAndSend("/topic/chat/" + chatId, savedMessage);
    }
}