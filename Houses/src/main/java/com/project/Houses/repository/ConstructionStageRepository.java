package com.project.Houses.repository;

import com.project.Houses.entity.ConstructionStage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ConstructionStageRepository extends JpaRepository<ConstructionStage, Long> {
}