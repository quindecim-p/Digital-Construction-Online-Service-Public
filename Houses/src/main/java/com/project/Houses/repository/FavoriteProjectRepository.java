package com.project.Houses.repository;

import com.project.Houses.entity.FavoriteProject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FavoriteProjectRepository extends JpaRepository<FavoriteProject, Long> {
}