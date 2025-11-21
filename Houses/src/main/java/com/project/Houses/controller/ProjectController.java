package com.project.Houses.controller;

import com.project.Houses.dto.comment.CommentCreateDto;
import com.project.Houses.dto.comment.CommentDto;
import com.project.Houses.dto.project.*;
import com.project.Houses.enums.ProjectStatus;
import com.project.Houses.service.ProjectService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<ProjectResponseDto> createProject(
            @Valid @RequestPart("project") ProjectCreateDto projectDto,
            @RequestPart(value = "images", required = false) List<MultipartFile> images) {

        ProjectResponseDto createdProject = projectService.createProject(projectDto, images);
        return new ResponseEntity<>(createdProject, HttpStatus.CREATED);
    }

    @GetMapping("/my-projects")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<List<SellerProjectDto>> getMyProjects(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer roomCount,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) ProjectStatus status,
            @RequestParam(required = false) Integer floorCount,
            @RequestParam(required = false) Double minArea,
            @RequestParam(required = false) Double maxArea) {
        List<SellerProjectDto> projects = projectService.getProjectsByCurrentSeller(
                search, roomCount, minPrice, maxPrice, status, floorCount, minArea, maxArea);
        return ResponseEntity.ok(projects);
    }

    @GetMapping("/{id}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ProjectDetailsDto> getProjectDetails(
            @PathVariable Long id,
            HttpServletRequest request
    ) {
        return ResponseEntity.ok(projectService.getProjectDetailsById(id, request));
    }

    @PostMapping("/{id}/comments")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CommentDto> addComment(
            @PathVariable("id") Long projectId,
            @Valid @RequestBody CommentCreateDto commentDto) {
        CommentDto createdComment = projectService.addCommentToProject(projectId, commentDto);
        return new ResponseEntity<>(createdComment, HttpStatus.CREATED);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<ProjectResponseDto> updateProject(
            @PathVariable Long id,
            @Valid @RequestPart("project") ProjectUpdateDto updateDto,
            @RequestPart(value = "newImages", required = false) List<MultipartFile> newImages) {

        ProjectResponseDto updatedProject = projectService.updateProject(id, updateDto, newImages);
        return ResponseEntity.ok(updatedProject);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/catalog")
    @PreAuthorize("permitAll()")
    public ResponseEntity<List<SellerProjectDto>> getCatalogProjects(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer roomCount,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) ProjectStatus status,
            @RequestParam(required = false) Integer floorCount,
            @RequestParam(required = false) Double minArea,
            @RequestParam(required = false) Double maxArea) {

        List<SellerProjectDto> projects = projectService.getCatalogProjects(
                search, roomCount, minPrice, maxPrice, status, floorCount, minArea, maxArea);

        return ResponseEntity.ok(projects);
    }

    @PostMapping("/{id}/favorite")
    @PreAuthorize("hasAuthority('ROLE_BUYER')")
    public ResponseEntity<Void> toggleFavorite(@PathVariable Long id) {
        projectService.toggleFavorite(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/favorites")
    @PreAuthorize("hasAuthority('ROLE_BUYER')")
    public ResponseEntity<List<SellerProjectDto>> getFavoriteProjects() {
        List<SellerProjectDto> favoriteProjects = projectService.getFavoriteProjects();
        return ResponseEntity.ok(favoriteProjects);
    }

    @GetMapping("/map")
    public ResponseEntity<List<ProjectMapDto>> getProjectsForMap() {
        return ResponseEntity.ok(projectService.getProjectsForMap());
    }

    @GetMapping("/my-simple-list")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<List<ProjectSimpleDto>> getMyProjectsSimpleList() {
        return ResponseEntity.ok(projectService.getProjectsByCurrentSellerSimple());
    }

    @GetMapping("/my-deals-projects")
    @PreAuthorize("hasAuthority('ROLE_BUYER')")
    public ResponseEntity<List<ProjectSimpleDto>> getProjectsForBuyerChats() {
        return ResponseEntity.ok(projectService.getProjectsForBuyerChats());
    }

}