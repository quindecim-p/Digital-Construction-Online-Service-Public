package com.project.Houses.repository;

import com.project.Houses.entity.StagePhoto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface StagePhotoRepository extends JpaRepository<StagePhoto, Long> {
}