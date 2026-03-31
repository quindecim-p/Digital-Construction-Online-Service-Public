package com.project.Houses.service.impl;

import com.project.Houses.dto.chat.ChatListItemDto;
import com.project.Houses.dto.chat.MessageDto;
import com.project.Houses.entity.*;
import com.project.Houses.repository.ApplicationRepository;
import com.project.Houses.repository.AttachmentRepository;
import com.project.Houses.repository.MessageRepository;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.ChatService;
import com.project.Houses.service.FileStorageService;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private final FileStorageService fileStorageService;
    private final MessageRepository messageRepository;
    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final AttachmentRepository attachmentRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final ModelMapper modelMapper;

    @Override
    @Transactional(readOnly = true)
    public List<ChatListItemDto> getMyChats(Principal principal, String search, Long projectId) {
        User currentUser = userRepository.findByLogin(principal.getName())
                .orElseThrow(() -> new IllegalStateException("Пользователь не найден"));

        List<Application> applications = applicationRepository.findActiveChatsForUser(currentUser);

        return applications.stream()
                .filter(app -> {
                    if (projectId != null) {
                        return app.getProject().getId().equals(projectId);
                    }
                    return true;
                })
                .filter(app -> {
                    if (search != null && !search.isBlank()) {
                        String pattern = search.toLowerCase();
                        boolean isCurrentUserBuyer = app.getBuyer().getId().equals(currentUser.getId());
                        User correspondent = isCurrentUserBuyer ? app.getProject().getSeller() : app.getBuyer();
                        PersonalData corrData = correspondent.getPersonalData();

                        if (corrData == null) return false;

                        return (corrData.getFirstName() != null && corrData.getFirstName().toLowerCase().contains(pattern)) ||
                                (corrData.getLastName() != null && corrData.getLastName().toLowerCase().contains(pattern)) ||
                                (correspondent.getLogin() != null && correspondent.getLogin().toLowerCase().contains(pattern));
                    }
                    return true;
                })
                .map(app -> {
                    ChatListItemDto dto = modelMapper.map(app, ChatListItemDto.class);

                    boolean isCurrentUserBuyer = app.getBuyer().getId().equals(currentUser.getId());
                    User correspondent = isCurrentUserBuyer ? app.getProject().getSeller() : app.getBuyer();

                    dto.setCorrespondentLogin(correspondent.getLogin());
                    if (correspondent.getPersonalData() != null) {
                        dto.setCorrespondentFullName(correspondent.getPersonalData().getFirstName() + " " + correspondent.getPersonalData().getLastName());
                    }
                    dto.setCorrespondentRole(isCurrentUserBuyer ? "Подрядчик" : "Покупатель");

                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MessageDto> getMessages(String chatId, Principal principal) {
        Application app = findAndVerifyApplication(UUID.fromString(chatId), principal.getName());
        List<Message> messages = messageRepository.findByApplicationOrderBySentAtAsc(app);
        return messages.stream()
                .map(message -> modelMapper.map(message, MessageDto.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public MessageDto sendMessage(String chatId, String content, String userLogin) {
        User currentUser = userRepository.findByLogin(userLogin)
                .orElseThrow(() -> new IllegalStateException("Пользователь '" + userLogin + "' не найден"));

        Application app = findAndVerifyApplication(UUID.fromString(chatId), userLogin);

        Message message = new Message();
        message.setApplication(app);
        message.setSender(currentUser);
        message.setContent(content);

        Message savedMessage = messageRepository.save(message);
        return modelMapper.map(savedMessage, MessageDto.class);
    }

    @Override
    @Transactional
    public void sendMessageWithAttachment(UUID chatId, MultipartFile file, String content) {
        User currentUser = getCurrentUser();
        Application app = findAndVerifyApplication(chatId, currentUser.getLogin());
        String originalFileName = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename()));
        String storedFileName = fileStorageService.storeFile(file);

        Message message = new Message();
        message.setApplication(app);
        message.setSender(currentUser);

        if (content != null && !content.isBlank()) {
            message.setContent(content);
        } else {
            message.setContent("Прикреплен файл: " + originalFileName);
        }

        Attachment attachment = new Attachment();
        attachment.setMessage(message);
        attachment.setOriginalFileName(originalFileName);
        attachment.setStoredFileName(storedFileName);
        attachment.setFileType(file.getContentType());
        attachment.setSize(file.getSize());
        message.setAttachment(attachment);

        Message savedMessage = messageRepository.save(message);

        MessageDto dto = modelMapper.map(savedMessage, MessageDto.class);
        messagingTemplate.convertAndSend("/topic/chat/" + chatId, dto);

    }

    @Override
    @Transactional(readOnly = true)
    public Resource loadFileAsResource(Long attachmentId) {
        User currentUser = getCurrentUser();
        Attachment attachment = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new EntityNotFoundException("Файл не найден"));

        Application app = attachment.getMessage().getApplication();
        boolean isBuyer = app.getBuyer().getId().equals(currentUser.getId());
        boolean isSeller = app.getProject().getSeller().getId().equals(currentUser.getId());

        if (!isBuyer && !isSeller) {
            throw new AccessDeniedException("У вас нет доступа к этому файлу.");
        }

        return fileStorageService.loadFileAsResource(attachment.getStoredFileName());
    }

    private Application findAndVerifyApplication(UUID chatId, String userLogin) {
        User currentUser = userRepository.findByLogin(userLogin)
                .orElseThrow(() -> new IllegalStateException("Пользователь '" + userLogin + "' не найден"));

        Application app = applicationRepository.findByChatId(chatId)
                .orElseThrow(() -> new EntityNotFoundException("Чат с ID " + chatId + " не найден"));

        boolean isBuyer = app.getBuyer().getId().equals(currentUser.getId());
        boolean isSeller = app.getProject().getSeller().getId().equals(currentUser.getId());

        if (!isBuyer && !isSeller) {
            throw new AccessDeniedException("У вас нет доступа к этому чату.");
        }
        return app;
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Пользователь не аутентифицирован"));
    }
}