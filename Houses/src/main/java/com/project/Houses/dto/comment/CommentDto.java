package com.project.Houses.dto.comment;

import com.project.Houses.dto.user.UserSummaryDto;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class CommentDto {
    private Long id;
    private String text;
    private LocalDateTime createdAt;
    private UserSummaryDto author;
    private List<CommentDto> replies;
}