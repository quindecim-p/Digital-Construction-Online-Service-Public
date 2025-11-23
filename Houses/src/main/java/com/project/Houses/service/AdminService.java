package com.project.Houses.service;

import com.project.Houses.dto.auth.SignUpRequest;
import com.project.Houses.dto.comment.CommentDto;
import com.project.Houses.dto.review.ReviewDto;
import com.project.Houses.dto.stats.AdminStatisticsDto;
import com.project.Houses.dto.user.AdminUserDto;
import com.project.Houses.dto.user.AdminUserUpdateDto;
import org.springframework.data.domain.Sort;

import java.util.List;

public interface AdminService {
    List<AdminUserDto> getAllUsers(String searchTerm, String role, String sortBy, Sort.Direction direction);
    void deleteUser(Long userId);
    void blockUser(Long userId);
    void unblockUser(Long userId);
    AdminUserDto updateUser(Long userId, AdminUserUpdateDto updateDto);
    AdminUserDto createUser(SignUpRequest signUpRequest);
    AdminStatisticsDto getAdminStatistics();
    List<CommentDto> getModerationComments(String searchUser, Sort.Direction direction);
    List<ReviewDto> getModerationReviews(String searchUser, Sort.Direction direction);
    void deleteComment(Long id);
    void deleteReview(Long id);
    void deleteProject(Long id);
    void deleteAllContentByUser(String login);
}