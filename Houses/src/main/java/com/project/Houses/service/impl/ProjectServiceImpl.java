package com.project.Houses.service.impl;

import com.project.Houses.dto.comment.CommentCreateDto;
import com.project.Houses.dto.comment.CommentDto;
import com.project.Houses.dto.project.*;
import com.project.Houses.dto.review.ReviewDto;
import com.project.Houses.dto.user.SellerContactDto;
import com.project.Houses.entity.*;
import com.project.Houses.enums.ProjectStatus;
import com.project.Houses.enums.Role;
import com.project.Houses.repository.*;
import com.project.Houses.service.FileStorageService;
import com.project.Houses.service.ProjectService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Root;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.*;

import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Predicate;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;
    private final CommentRepository commentRepository;
    private final ProjectImageRepository projectImageRepository;
    private final FavoriteProjectRepository favoriteProjectRepository;
    private final ApplicationRepository applicationRepository;
    private final ModelMapper modelMapper;

    private Optional<User> getOptionalCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication instanceof AnonymousAuthenticationToken) {
            return Optional.empty();
        }
        String login = authentication.getName();
        return userRepository.findByLogin(login);
    }

    private User getCurrentUser() {
        return getOptionalCurrentUser().orElseThrow(() -> new IllegalStateException("Пользователь не аутентифицирован"));
    }

    @Override
    @Transactional
    public ProjectResponseDto createProject(ProjectCreateDto projectDto, List<MultipartFile> images) {
        if (images == null || images.isEmpty()) {
            throw new IllegalArgumentException("Необходимо загрузить хотя бы одно изображение.");
        }

        User currentUser = getCurrentUser();

        Project project = modelMapper.map(projectDto, Project.class);
        project.setSeller(currentUser);

        if (!images.isEmpty()) {
            List<ProjectImage> projectImages = images.stream().map(file -> {
                String fileName = fileStorageService.storeFile(file);
                ProjectImage img = new ProjectImage();
                img.setImageUrl("/uploads/" + fileName);
                img.setProject(project);
                return img;
            }).collect(Collectors.toList());
            project.setImages(projectImages);
        }

        Project savedProject = projectRepository.save(project);

        return modelMapper.map(savedProject, ProjectResponseDto.class);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SellerProjectDto> getProjectsByCurrentSeller(
            String search, Integer roomCount, BigDecimal minPrice, BigDecimal maxPrice,
            ProjectStatus status, Integer floorCount, Double minArea, Double maxArea) {

        User currentUser = getCurrentUser();

        Specification<Project> spec = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            predicates.add(criteriaBuilder.equal(root.get("seller").get("id"), currentUser.getId()));

            applyFilter(search, roomCount, minPrice, maxPrice, root, criteriaBuilder, predicates);

            if (status != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), status));
            }
            if (floorCount != null) {
                predicates.add(criteriaBuilder.equal(root.get("floorCount"), floorCount));
            }
            if (minArea != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("houseArea"), minArea));
            }
            if (maxArea != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("houseArea"), maxArea));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };

        List<Project> projects = projectRepository.findAll(spec);

        return projects.stream()
                .map(this::mapProjectToSellerProjectDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ProjectDetailsDto getProjectDetailsById(Long id, HttpServletRequest request) {
        Project project = projectRepository.findByIdWithSeller(id)
                .orElseThrow(() -> new EntityNotFoundException("Проект с ID " + id + " не найден"));

        Optional<User> optionalCurrentUser = getOptionalCurrentUser();
        ProjectDetailsDto dto = modelMapper.map(project, ProjectDetailsDto.class);

        if (optionalCurrentUser.isPresent()) {
            User currentUser = optionalCurrentUser.get();

            dto.setOwner(project.getSeller().getId().equals(currentUser.getId()));

            if (currentUser.getRole() == Role.ROLE_BUYER) {
                dto.setFavorite(favoriteProjectRepository.existsByUserIdAndProjectId(currentUser.getId(), id));

                if (!currentUser.getId().equals(project.getSeller().getId())) {
                    HttpSession session = request.getSession();
                    @SuppressWarnings("unchecked")
                    Set<Long> viewedProjects = (Set<Long>) session.getAttribute("viewedProjects");
                    if (viewedProjects == null) {
                        viewedProjects = new HashSet<>();
                    }
                    if (!viewedProjects.contains(id)) {
                        projectRepository.incrementViewCount(id);
                        viewedProjects.add(id);
                        session.setAttribute("viewedProjects", viewedProjects);
                    }
                }
            } else {
                dto.setFavorite(false);
            }
        } else {
            dto.setOwner(false);
            dto.setFavorite(false);
        }

        PersonalData sellerData = project.getSeller().getPersonalData();
        SellerContactDto sellerDto = modelMapper.map(sellerData, SellerContactDto.class);
        sellerDto.setId(project.getSeller().getId());
        dto.setSeller(sellerDto);

        dto.setImages(project.getImages().stream()
                .map(img -> {
                    ProjectImageDto imgDto = new ProjectImageDto();
                    imgDto.setId(img.getId());
                    imgDto.setUrl(img.getImageUrl());
                    return imgDto;
                })
                .collect(Collectors.toList()));

        dto.setReviews(project.getReviews().stream()
                .map(review -> modelMapper.map(review, ReviewDto.class))
                .collect(Collectors.toList()));

        dto.setComments(project.getComments().stream()
                .filter(c -> c.getParentComment() == null)
                .map(c -> modelMapper.map(c, CommentDto.class))
                .collect(Collectors.toList()));

        return dto;
    }

    @Override
    @Transactional
    public void toggleFavorite(Long projectId) {
        User currentUser = getCurrentUser();
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("Проект не найден"));

        if (currentUser.getRole() != Role.ROLE_BUYER) {
            throw new AccessDeniedException("Только покупатели могут добавлять объекты в избранное.");
        }

        Optional<FavoriteProject> existingFavorite = favoriteProjectRepository.findByUserIdAndProjectId(currentUser.getId(), projectId);

        if (existingFavorite.isPresent()) {
            favoriteProjectRepository.delete(existingFavorite.get());
        } else {
            favoriteProjectRepository.save(new FavoriteProject(currentUser, project));
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<SellerProjectDto> getFavoriteProjects() {
        User currentUser = getCurrentUser();

        List<FavoriteProject> favorites = favoriteProjectRepository.findAllByUser(currentUser);

        return favorites.stream()
                .map(FavoriteProject::getProject)
                .map(this::mapProjectToSellerProjectDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CommentDto addCommentToProject(Long projectId, CommentCreateDto commentDto) {
        User currentUser = getCurrentUser();
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("Проект не найден"));

        if (currentUser.getRole() == Role.ROLE_SELLER && !project.getSeller().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("Риелторы не могут комментировать чужие проекты.");
        }

        Comment comment = new Comment();
        comment.setText(commentDto.getText());
        comment.setProject(project);
        comment.setAuthor(currentUser);

        if (commentDto.getParentId() != null) {
            Comment parent = commentRepository.findById(commentDto.getParentId())
                    .orElseThrow(() -> new EntityNotFoundException("Родительский комментарий не найден"));
            comment.setParentComment(parent);
        }

        Comment savedComment = commentRepository.save(comment);
        return modelMapper.map(savedComment, CommentDto.class);
    }

    @Override
    @Transactional
    public ProjectResponseDto updateProject(Long projectId, ProjectUpdateDto updateDto, List<MultipartFile> newImages) {
        User currentUser = getCurrentUser();
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("Проект не найден"));

        if (!project.getSeller().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("Вы не можете редактировать чужой проект.");
        }

        modelMapper.map(updateDto, project);

        if (updateDto.getImagesToDelete() != null && !updateDto.getImagesToDelete().isEmpty()) {
            List<ProjectImage> imagesToRemove = project.getImages().stream()
                    .filter(img -> updateDto.getImagesToDelete().contains(img.getId()))
                    .collect(Collectors.toList());

            project.getImages().removeAll(imagesToRemove);
            projectImageRepository.deleteAll(imagesToRemove);
        }

        if (newImages != null && !newImages.isEmpty()) {
            List<ProjectImage> addedImages = newImages.stream().map(file -> {
                String fileName = fileStorageService.storeFile(file);
                ProjectImage img = new ProjectImage();
                img.setImageUrl("/uploads/" + fileName);
                img.setProject(project);
                return img;
            }).toList();
            project.getImages().addAll(addedImages);
        }

        Project updatedProject = projectRepository.save(project);
        return modelMapper.map(updatedProject, ProjectResponseDto.class);
    }

    @Override
    @Transactional
    public void deleteProject(Long projectId) {
        User currentUser = getCurrentUser();
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("Проект не найден"));

        if (!project.getSeller().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("Вы не можете удалить чужой проект.");
        }

        if (project.getImages() != null) {
            project.getImages().forEach(image -> fileStorageService.deleteFile(image.getImageUrl()));
        }

        projectRepository.delete(project);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SellerProjectDto> getCatalogProjects(
            String search, Integer roomCount, BigDecimal minPrice, BigDecimal maxPrice,
            ProjectStatus status, Integer floorCount, Double minArea, Double maxArea) {

        Specification<Project> spec = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (status != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), status));
            }

            applyFilter(search, roomCount, minPrice, maxPrice, root, criteriaBuilder, predicates);

            if (floorCount != null) {
                predicates.add(criteriaBuilder.equal(root.get("floorCount"), floorCount));
            }
            if (minArea != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("houseArea"), minArea));
            }
            if (maxArea != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("houseArea"), maxArea));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };

        List<Project> projects = projectRepository.findAll(spec);

        return projects.stream()
                .map(this::mapProjectToSellerProjectDto)
                .collect(Collectors.toList());
    }

    private void applyFilter(String search, Integer roomCount, BigDecimal minPrice, BigDecimal maxPrice, Root<Project> root, CriteriaBuilder criteriaBuilder, List<Predicate> predicates) {
        if (search != null && !search.isBlank()) {
            String pattern = "%" + search.toLowerCase() + "%";
            predicates.add(criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("address")), pattern)
            ));
        }
        if (roomCount != null) {
            predicates.add(criteriaBuilder.equal(root.get("roomCount"), roomCount));
        }
        if (minPrice != null) {
            predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("price"), minPrice));
        }
        if (maxPrice != null) {
            predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("price"), maxPrice));
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectMapDto> getProjectsForMap() {
        List<Project> projects = projectRepository.findAll();

        return projects.stream()
                .filter(project -> project.getLatitude() != null && project.getLongitude() != null)
                .map(project -> {
                    ProjectMapDto dto = modelMapper.map(project, ProjectMapDto.class);
                    if (project.getImages() != null && !project.getImages().isEmpty()) {
                        dto.setPrimaryImageUrl(project.getImages().getFirst().getImageUrl());
                    }
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectSimpleDto> getProjectsByCurrentSellerSimple() {
        User currentUser = getCurrentUser();
        return projectRepository.findAllBySeller(currentUser).stream()
                .map(p -> new ProjectSimpleDto(p.getId(), p.getTitle()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectSimpleDto> getProjectsForBuyerChats() {
        User currentUser = getCurrentUser();
        List<Application> applications = applicationRepository.findActiveChatsForUser(currentUser);

        return applications.stream()
                .map(Application::getProject)
                .distinct()
                .map(p -> new ProjectSimpleDto(p.getId(), p.getTitle()))
                .collect(Collectors.toList());
    }

    private SellerProjectDto mapProjectToSellerProjectDto(Project project) {
        SellerProjectDto dto = modelMapper.map(project, SellerProjectDto.class);

        if (project.getImages() != null && !project.getImages().isEmpty()) {
            dto.setPrimaryImageUrl(project.getImages().getFirst().getImageUrl());
        }

        dto.setCommentCount(project.getComments() != null ? project.getComments().size() : 0);
        dto.setReviewCount(project.getReviews() != null ? project.getReviews().size() : 0);
        dto.setAverageRating(getAverageRating(project));

        return dto;
    }

    private double getAverageRating(Project project) {
        if (project.getReviews() == null || project.getReviews().isEmpty()) {
            return 0.0;
        }
        return project.getReviews().stream()
                .mapToDouble(Review::getRating)
                .average()
                .orElse(0.0);
    }

}