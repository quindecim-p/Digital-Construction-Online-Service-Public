package com.project.Houses.dto.chat;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class MessageDto {
    private Long id;
    private Long senderId;
    private String senderLogin;
    private String content;
    private AttachmentDto attachment;
    private LocalDateTime sentAt;
}