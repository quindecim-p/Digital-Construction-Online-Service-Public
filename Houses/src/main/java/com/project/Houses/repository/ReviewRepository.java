package com.project.Houses.repository;

import com.project.Houses.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    boolean existsByAuthorIdAndProjectId(Long authorId, Long projectId);
}