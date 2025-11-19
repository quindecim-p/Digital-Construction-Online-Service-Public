package com.project.Houses.config;

import com.project.Houses.dto.application.ApplicationBuyerDto;
import com.project.Houses.dto.auth.SignUpRequest;
import com.project.Houses.dto.comment.CommentDto;
import com.project.Houses.dto.project.ProjectDetailsDto;
import com.project.Houses.dto.project.ProjectMapDto;
import com.project.Houses.dto.project.SellerProjectDto;
import com.project.Houses.dto.review.ReviewDto;
import com.project.Houses.dto.user.AdminUserDto;
import com.project.Houses.dto.user.ProfileUpdateDto;
import com.project.Houses.dto.user.SellerContactDto;
import com.project.Houses.dto.user.UserProfileDto;
import com.project.Houses.entity.*;
import org.modelmapper.ModelMapper;
import org.modelmapper.convention.MatchingStrategies;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;

@Configuration
public class ApplicationConfig {

    @Bean
    public ModelMapper modelMapper() {
        ModelMapper modelMapper = new ModelMapper();
        modelMapper.getConfiguration().setMatchingStrategy(MatchingStrategies.STRICT);

        modelMapper.typeMap(User.class, AdminUserDto.class)
                .addMappings(mapper -> {
                    mapper.map(src -> src.getPersonalData().getFirstName(), AdminUserDto::setFirstName);
                    mapper.map(src -> src.getPersonalData().getLastName(), AdminUserDto::setLastName);
                    mapper.map(src -> src.getPersonalData().getEmail(), AdminUserDto::setEmail);
                    mapper.map(src -> src.getPersonalData().getPhoneNumber(), AdminUserDto::setPhoneNumber);
                    mapper.map(src -> src.getPersonalData().getCompanyName(), AdminUserDto::setCompanyName);
                    mapper.map(src -> src.getPersonalData().getRealtorInfo(), AdminUserDto::setRealtorInfo);
                    mapper.map(User::isLocked, AdminUserDto::setLocked);
                });

        modelMapper.typeMap(SignUpRequest.class, User.class)
                .addMappings(mapper -> mapper.skip(User::setPassword));

        modelMapper.typeMap(SignUpRequest.class, PersonalData.class);

        modelMapper.typeMap(User.class, UserProfileDto.class)
                .addMappings(mapper -> {
                    mapper.map(src -> src.getPersonalData().getFirstName(), UserProfileDto::setFirstName);
                    mapper.map(src -> src.getPersonalData().getLastName(), UserProfileDto::setLastName);
                    mapper.map(src -> src.getPersonalData().getEmail(), UserProfileDto::setEmail);
                    mapper.map(src -> src.getPersonalData().getPhoneNumber(), UserProfileDto::setPhoneNumber);
                    mapper.map(src -> src.getPersonalData().getCompanyName(), UserProfileDto::setCompanyName);
                    mapper.map(src -> src.getPersonalData().getRealtorInfo(), UserProfileDto::setRealtorInfo);

                    mapper.map(User::getRole, UserProfileDto::setRole);
                });

        modelMapper.createTypeMap(ProfileUpdateDto.class, PersonalData.class)
                .addMappings(mapper -> {
                    mapper.skip(PersonalData::setId);
                    mapper.skip(PersonalData::setUser);
                });

        modelMapper.typeMap(Project.class, SellerProjectDto.class)
                .addMappings(mapper -> mapper.skip(SellerProjectDto::setPrimaryImageUrl));

        modelMapper.typeMap(Project.class, ProjectDetailsDto.class)
                .addMappings(mapper -> {
                    mapper.skip(ProjectDetailsDto::setImages);
                    mapper.skip(ProjectDetailsDto::setComments);
                });

        modelMapper.typeMap(PersonalData.class, SellerContactDto.class);

        modelMapper.typeMap(Review.class, ReviewDto.class)
                .addMappings(mapper -> {
                    mapper.map(src -> src.getAuthor().getLogin(), (dest, v) -> dest.getAuthor().setLogin((String) v));
                    mapper.map(src -> src.getAuthor().getId(), (dest, v) -> dest.getAuthor().setId((Long) v));
                });

        modelMapper.typeMap(Comment.class, CommentDto.class)
                .addMappings(mapper -> {
                    mapper.map(src -> src.getAuthor().getLogin(), (dest, v) -> dest.getAuthor().setLogin((String) v));
                    mapper.map(src -> src.getAuthor().getId(), (dest, v) -> dest.getAuthor().setId((Long) v));
                });

        modelMapper.typeMap(Application.class, ApplicationBuyerDto.class)
                .addMappings(mapper -> mapper.skip(ApplicationBuyerDto::setProjectInfo))
                .setPostConverter(context -> {
                    Application source = context.getSource();
                    ApplicationBuyerDto destination = context.getDestination();
                    Project project = source.getProject();

                    if (project != null) {
                        ApplicationBuyerDto.ProjectInfo projectInfo = getProjectInfo(project);

                        destination.setProjectInfo(projectInfo);
                    }
                    return destination;
                });

        modelMapper.typeMap(Project.class, ProjectMapDto.class)
                .addMappings(mapper -> mapper.skip(ProjectMapDto::setPrimaryImageUrl));

        return modelMapper;
    }

    private static ApplicationBuyerDto.ProjectInfo getProjectInfo(Project project) {
        ApplicationBuyerDto.ProjectInfo projectInfo = new ApplicationBuyerDto.ProjectInfo();
        projectInfo.setId(project.getId());
        projectInfo.setTitle(project.getTitle());

        BigDecimal price = project.getPrice();
        projectInfo.setPrice(price != null ? price.doubleValue() : null);

        if (project.getImages() != null && !project.getImages().isEmpty()) {
            projectInfo.setMainImageUrl(project.getImages().getFirst().getImageUrl());
        }
        return projectInfo;
    }
}