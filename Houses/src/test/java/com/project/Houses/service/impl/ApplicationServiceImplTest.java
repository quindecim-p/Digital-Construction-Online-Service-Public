package com.project.Houses.service.impl;

import com.project.Houses.dto.application.ApplicationBuyerDto;
import com.project.Houses.dto.application.ApplicationCreateDto;
import com.project.Houses.entity.Application;
import com.project.Houses.entity.Project;
import com.project.Houses.entity.User;
import com.project.Houses.enums.ApplicationStatus;
import com.project.Houses.enums.ProjectStatus;
import com.project.Houses.exception.ApplicationAlreadyExistsException;
import com.project.Houses.repository.ApplicationRepository;
import com.project.Houses.repository.ProjectRepository;
import com.project.Houses.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockedStatic;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceImplTest {

    @Mock private ApplicationRepository applicationRepository;
    @Mock private ProjectRepository projectRepository;
    @Mock private UserRepository userRepository;
    @Mock private ModelMapper modelMapper;

    @InjectMocks
    private ApplicationServiceImpl applicationService;

    private MockedStatic<SecurityContextHolder> securityContextMock;

    @BeforeEach
    void setUp() {
        securityContextMock = mockStatic(SecurityContextHolder.class);
        SecurityContext securityContext = mock(SecurityContext.class);
        Authentication authentication = mock(Authentication.class);

        securityContextMock.when(SecurityContextHolder::getContext).thenReturn(securityContext);
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getName()).thenReturn("currentUser");
    }

    @AfterEach
    void tearDown() {
        securityContextMock.close();
    }

    @Test
    void createApplication_ShouldSuccess_WhenValid() {
        User buyer = new User();
        buyer.setId(1L);
        User seller = new User();
        seller.setId(2L);

        Project project = new Project();
        project.setId(10L);
        project.setStatus(ProjectStatus.FOR_SALE);
        project.setSeller(seller);

        ApplicationCreateDto dto = new ApplicationCreateDto();
        dto.setBuyerComment("Want to buy");

        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(buyer));
        when(projectRepository.findById(10L)).thenReturn(Optional.of(project));
        when(applicationRepository.findByBuyerIdAndProjectId(1L, 10L)).thenReturn(Optional.empty());

        Application savedApp = new Application();
        savedApp.setId(100L);
        when(applicationRepository.save(any(Application.class))).thenReturn(savedApp);

        Long appId = applicationService.createApplication(10L, dto);

        assertEquals(100L, appId);
        verify(applicationRepository).save(any(Application.class));
    }

    @Test
    void createApplication_ShouldThrow_WhenProjectNotForSale() {
        User buyer = new User();
        Project project = new Project();
        project.setStatus(ProjectStatus.SOLD);

        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(buyer));
        when(projectRepository.findById(10L)).thenReturn(Optional.of(project));

        assertThrows(IllegalStateException.class, () -> applicationService.createApplication(10L, new ApplicationCreateDto()));
    }

    @Test
    void createApplication_ShouldThrow_WhenDuplicateActiveApplication() {
        User buyer = new User();
        buyer.setId(1L);
        User seller = new User();
        seller.setId(2L);

        Project project = new Project();
        project.setId(10L);
        project.setStatus(ProjectStatus.FOR_SALE);
        project.setSeller(seller);

        Application existingApp = new Application();
        existingApp.setStatus(ApplicationStatus.PENDING);

        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(buyer));
        when(projectRepository.findById(10L)).thenReturn(Optional.of(project));
        when(applicationRepository.findByBuyerIdAndProjectId(1L, 10L)).thenReturn(Optional.of(existingApp));

        assertThrows(ApplicationAlreadyExistsException.class, () -> applicationService.createApplication(10L, new ApplicationCreateDto()));
    }

    @Test
    void getMyApplications_ShouldReturnList() {
        User user = new User();
        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(user));

        List<Application> apps = List.of(new Application(), new Application());
        when(applicationRepository.findAll(any(Specification.class), any(Sort.class))).thenReturn(apps);
        when(modelMapper.map(any(), eq(ApplicationBuyerDto.class))).thenReturn(new ApplicationBuyerDto());

        List<ApplicationBuyerDto> result = applicationService.getMyApplications(null, null, "id", Sort.Direction.ASC);

        assertEquals(2, result.size());
    }

    @Test
    void cancelMyApplication_ShouldCancel_WhenPending() {
        User user = new User();
        user.setId(1L);

        Application app = new Application();
        app.setBuyer(user);
        app.setStatus(ApplicationStatus.PENDING);

        when(userRepository.findByLogin("currentUser")).thenReturn(Optional.of(user));
        when(applicationRepository.findById(50L)).thenReturn(Optional.of(app));

        applicationService.cancelMyApplication(50L);

        assertEquals(ApplicationStatus.CANCELLED, app.getStatus());
        verify(applicationRepository).save(app);
    }
}