package com.project.Houses.dto.document;

import com.project.Houses.enums.DocumentType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DocumentCreateDto {

    @NotBlank(message = "Название документа не может быть пустым")
    private String title;

    @NotNull(message = "Тип документа не может быть пустым")
    private DocumentType documentType;

    @NotNull(message = "ID проекта не может быть пустым")
    private Long projectId;

    @NotNull(message = "ID владельца документа не может быть пустым")
    private Long ownerId;
}