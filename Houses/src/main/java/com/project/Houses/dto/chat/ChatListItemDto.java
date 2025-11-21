package com.project.Houses.dto.chat;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class ChatListItemDto {
    private UUID chatId;
    private String projectTitle;
    private Long projectId;
    private String correspondentLogin;
    private String correspondentFullName;
    private String correspondentRole;
    private LocalDateTime dealStartedAt;
}