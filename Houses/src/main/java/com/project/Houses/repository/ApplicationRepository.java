package com.project.Houses.repository;

import com.project.Houses.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    boolean existsByBuyerIdAndProjectId(Long buyerId, Long projectId);
}