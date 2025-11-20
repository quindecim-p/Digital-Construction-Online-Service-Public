package com.project.Houses.dto.chat;

import lombok.Data;

@Data
public class AttachmentDto {
    private Long id;
    private String originalFileName;
    private String fileType;
    private long size;
}