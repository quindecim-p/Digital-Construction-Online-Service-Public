package com.project.Houses.repository;

import com.project.Houses.entity.Review;
import com.project.Houses.entity.User;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    boolean existsByAuthorIdAndProjectId(Long authorId, Long projectId);
    List<Review> findByAuthorLoginContainingIgnoreCase(String login, Sort sort);
    void deleteByAuthor(User author);
}