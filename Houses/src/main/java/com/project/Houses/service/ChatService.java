package com.project.Houses.service;

import com.project.Houses.dto.chat.ChatListItemDto;
import com.project.Houses.dto.chat.MessageDto;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

public interface ChatService {
    List<MessageDto> getMessages(String chatId, Principal principal);
    MessageDto sendMessage(String chatId, String content, String userLogin);
    void sendMessageWithAttachment(UUID chatId, MultipartFile file, String content);
    Resource loadFileAsResource(Long attachmentId);
    List<ChatListItemDto> getMyChats(Principal principal, String search, Long projectId);
}
