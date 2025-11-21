package com.project.Houses.service;

import com.project.Houses.dto.comment.CommentCreateDto;
import com.project.Houses.dto.comment.CommentDto;
import com.project.Houses.dto.project.*;
import com.project.Houses.enums.ProjectStatus;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;

public interface ProjectService {
    ProjectResponseDto createProject(ProjectCreateDto projectDto, List<MultipartFile> images);
    List<SellerProjectDto> getProjectsByCurrentSeller(
            String search, Integer roomCount, BigDecimal minPrice, BigDecimal maxPrice,
            ProjectStatus status, Integer floorCount, Double minArea, Double maxArea
    );
    ProjectDetailsDto getProjectDetailsById(Long id, HttpServletRequest request);
    CommentDto addCommentToProject(Long projectId, CommentCreateDto commentDto);
    ProjectResponseDto updateProject(Long projectId, ProjectUpdateDto updateDto, List<MultipartFile> newImages);
    void deleteProject(Long projectId);
    List<SellerProjectDto> getCatalogProjects(
            String search, Integer roomCount, BigDecimal minPrice, BigDecimal maxPrice,
            ProjectStatus status, Integer floorCount, Double minArea, Double maxArea
    );
    void toggleFavorite(Long projectId);
    List<SellerProjectDto> getFavoriteProjects();
    List<ProjectMapDto> getProjectsForMap();
    List<ProjectSimpleDto> getProjectsByCurrentSellerSimple();
    List<ProjectSimpleDto> getProjectsForBuyerChats();
}