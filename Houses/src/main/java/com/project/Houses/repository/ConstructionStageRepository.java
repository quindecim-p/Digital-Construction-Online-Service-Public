package com.project.Houses.repository;

import com.project.Houses.entity.ConstructionStage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConstructionStageRepository extends JpaRepository<ConstructionStage, Long> {
    List<ConstructionStage> findAllByProjectIdOrderByStartDateAsc(Long projectId);
}