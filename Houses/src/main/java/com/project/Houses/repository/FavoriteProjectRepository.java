package com.project.Houses.repository;

import com.project.Houses.entity.FavoriteProject;
import com.project.Houses.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteProjectRepository extends JpaRepository<FavoriteProject, Long> {
    Optional<FavoriteProject> findByUserIdAndProjectId(Long userId, Long projectId);

    boolean existsByUserIdAndProjectId(Long userId, Long projectId);

    List<FavoriteProject> findAllByUser(User user);
}