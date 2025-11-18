package com.project.Houses.service.impl;

import com.project.Houses.dto.review.ReviewCreateDto;
import com.project.Houses.entity.Project;
import com.project.Houses.entity.Review;
import com.project.Houses.entity.User;
import com.project.Houses.repository.ProjectRepository;
import com.project.Houses.repository.ReviewRepository;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.ReviewService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public void createReview(Long projectId, ReviewCreateDto reviewDto) {
        User currentUser = getCurrentUser();
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("Проект не найден"));

        if (reviewRepository.existsByAuthorIdAndProjectId(currentUser.getId(), projectId)) {
            throw new IllegalStateException("Вы уже оставляли отзыв на этот объект.");
        }

        Review review = new Review();
        review.setAuthor(currentUser);
        review.setRecipient(project.getSeller());
        review.setProject(project);
        review.setRating(reviewDto.getRating());
        review.setText(reviewDto.getText());

        reviewRepository.save(review);
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Пользователь не найден"));
    }
}