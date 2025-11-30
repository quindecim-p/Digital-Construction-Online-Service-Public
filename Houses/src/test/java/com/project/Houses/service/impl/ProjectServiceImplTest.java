package com.project.Houses.service.impl;

import com.project.Houses.dto.comment.CommentCreateDto;
import com.project.Houses.dto.comment.CommentDto;
import com.project.Houses.dto.project.*;
import com.project.Houses.dto.user.SellerContactDto;
import com.project.Houses.entity.*;
import com.project.Houses.enums.Role;
import com.project.Houses.repository.*;
import com.project.Houses.service.FileStorageService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockedStatic;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.modelmapper.ModelMapper;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ProjectServiceImplTest {

    @Mock private ProjectRepository projectRepository;
    @Mock private UserRepository userRepository;
    @Mock private FileStorageService fileStorageService;
    @Mock private CommentRepository commentRepository;
    @Mock private FavoriteProjectRepository favoriteProjectRepository;
    @Mock private ApplicationRepository applicationRepository;
    @Mock private ModelMapper modelMapper;

    @InjectMocks
    private ProjectServiceImpl projectService;

    private MockedStatic<SecurityContextHolder> securityContextMock;

    @BeforeEach
    void setUp() {
        securityContextMock = mockStatic(SecurityContextHolder.class);
        SecurityContext securityContext = mock(SecurityContext.class);
        Authentication authentication = mock(Authentication.class);

        securityContextMock.when(SecurityContextHolder::getContext).thenReturn(securityContext);
        lenient().when(securityContext.getAuthentication()).thenReturn(authentication);
        lenient().when(authentication.isAuthenticated()).thenReturn(true);
        lenient().when(authentication.getName()).thenReturn("currentUser");
    }

    @AfterEach
    void tearDown() {
        securityContextMock.close();
    }

    @Test
    void createProject_ShouldSave_WhenImagesProvided() {
        User seller = new User();
        ProjectCreateDto dto = new ProjectCreateDto();
        MultipartFile file = mock(MultipartFile.class);

        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(seller));
        when(modelMapper.map(dto, Project.class)).thenReturn(new Project());
        when(fileStorageService.storeFile(any())).thenReturn("filename.jpg");
        when(projectRepository.save(any(Project.class))).thenAnswer(i -> i.getArgument(0));
        when(modelMapper.map(any(), eq(ProjectResponseDto.class))).thenReturn(new ProjectResponseDto());

        ProjectResponseDto result = projectService.createProject(dto, List.of(file));

        assertNotNull(result);
        verify(projectRepository).save(any(Project.class));
    }

    @Test
    void getProjectDetailsById_ShouldIncrementView_WhenBuyer() {
        User buyer = new User();
        buyer.setId(1L);
        buyer.setRole(Role.ROLE_BUYER);

        User seller = new User();
        seller.setId(2L);
        seller.setPersonalData(new PersonalData());

        Project project = new Project();
        project.setId(10L);
        project.setSeller(seller);
        project.setImages(new ArrayList<>());
        project.setReviews(new ArrayList<>());
        project.setComments(new ArrayList<>());
        project.setViewers(new HashSet<>());

        when(projectRepository.findByIdWithSeller(10L)).thenReturn(Optional.of(project));
        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(buyer));
        when(modelMapper.map(any(Project.class), eq(ProjectDetailsDto.class))).thenReturn(new ProjectDetailsDto());

        when(modelMapper.map(any(PersonalData.class), eq(SellerContactDto.class))).thenReturn(new SellerContactDto());

        projectService.getProjectDetailsById(10L, null);

        assertEquals(1L, project.getViewCount());
        verify(projectRepository).save(project);
    }

    @Test
    void toggleFavorite_ShouldAdd_WhenNotExists() {
        User buyer = new User();
        buyer.setId(1L);
        buyer.setRole(Role.ROLE_BUYER);

        Project project = new Project();
        project.setId(10L);

        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(buyer));
        when(projectRepository.findById(10L)).thenReturn(Optional.of(project));
        when(favoriteProjectRepository.findByUserIdAndProjectId(1L, 10L)).thenReturn(Optional.empty());

        projectService.toggleFavorite(10L);

        verify(favoriteProjectRepository).save(any(FavoriteProject.class));
    }

    @Test
    void addCommentToProject_ShouldSuccess() {
        User user = new User();
        Project project = new Project();
        project.setId(10L);

        CommentCreateDto dto = new CommentCreateDto();
        dto.setText("Nice house");

        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(user));
        when(projectRepository.findById(10L)).thenReturn(Optional.of(project));
        when(commentRepository.save(any(Comment.class))).thenReturn(new Comment());
        when(modelMapper.map(any(), eq(CommentDto.class))).thenReturn(new CommentDto());

        projectService.addCommentToProject(10L, dto);

        verify(commentRepository).save(any(Comment.class));
    }

    @Test
    void updateProject_ShouldUpdate_WhenOwner() {
        User seller = new User();
        seller.setId(2L);
        Project project = new Project();
        project.setId(10L);
        project.setSeller(seller);
        project.setImages(new ArrayList<>());

        ProjectUpdateDto updateDto = new ProjectUpdateDto();

        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(seller));
        when(projectRepository.findById(10L)).thenReturn(Optional.of(project));
        when(projectRepository.save(any(Project.class))).thenReturn(project);

        when(modelMapper.map(any(Project.class), eq(ProjectResponseDto.class))).thenReturn(new ProjectResponseDto());

        projectService.updateProject(10L, updateDto, null);

        verify(modelMapper).map(updateDto, project);
        verify(projectRepository).save(project);
    }

    @Test
    void deleteProject_ShouldThrow_WhenNotOwner() {
        User hacker = new User();
        hacker.setId(99L);

        User owner = new User();
        owner.setId(2L);

        Project project = new Project();
        project.setSeller(owner);

        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(hacker));
        when(projectRepository.findById(10L)).thenReturn(Optional.of(project));

        assertThrows(AccessDeniedException.class, () -> projectService.deleteProject(10L));
    }

    @Test
    void getProjectsByCurrentSeller_ShouldReturnList() {
        User seller = new User();
        seller.setId(2L);
        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(seller));

        when(projectRepository.findAll(any(Specification.class))).thenReturn(List.of(new Project()));
        when(modelMapper.map(any(), eq(SellerProjectDto.class))).thenReturn(new SellerProjectDto());

        var result = projectService.getProjectsByCurrentSeller(null, null, null, null, null, null, null, null);

        assertNotNull(result);
        assertFalse(result.isEmpty());
    }

    @Test
    void getFavoriteProjects_ShouldReturnList() {
        User buyer = new User();
        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(buyer));

        FavoriteProject fp = new FavoriteProject(buyer, new Project());
        when(favoriteProjectRepository.findAllByUser(buyer)).thenReturn(List.of(fp));
        when(modelMapper.map(any(), eq(SellerProjectDto.class))).thenReturn(new SellerProjectDto());

        var result = projectService.getFavoriteProjects();

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    void getCatalogProjects_ShouldReturnList() {
        when(projectRepository.findAll(any(Specification.class))).thenReturn(List.of(new Project()));
        when(modelMapper.map(any(), eq(SellerProjectDto.class))).thenReturn(new SellerProjectDto());

        var result = projectService.getCatalogProjects("search", 2, null, null, null, null, null, null);

        assertNotNull(result);
        verify(projectRepository).findAll(any(Specification.class));
    }

    @Test
    void getProjectsForMap_ShouldReturnOnlyWithCoords() {
        Project p1 = new Project();
        Project p2 = new Project();
        p2.setLatitude(55.0);
        p2.setLongitude(37.0);

        when(projectRepository.findAll()).thenReturn(List.of(p1, p2));
        when(modelMapper.map(any(), eq(ProjectMapDto.class))).thenReturn(new ProjectMapDto());

        var result = projectService.getProjectsForMap();

        assertEquals(1, result.size());
    }

    @Test
    void getProjectsByCurrentSellerSimple_ShouldReturnList() {
        User seller = new User();
        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(seller));
        when(projectRepository.findAllBySeller(seller)).thenReturn(List.of(new Project()));

        var result = projectService.getProjectsByCurrentSellerSimple();

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    void getProjectsForBuyerChats_ShouldReturnList() {
        User buyer = new User();
        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(buyer));

        Project project = new Project();
        project.setId(1L);
        project.setTitle("Test");

        Application app = new Application();
        app.setProject(project);

        when(applicationRepository.findActiveChatsForUser(buyer)).thenReturn(List.of(app));

        var result = projectService.getProjectsForBuyerChats();

        assertNotNull(result);
        assertEquals(1, result.size());
    }
}