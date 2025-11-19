package com.project.Houses.repository;

import com.project.Houses.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long>, JpaSpecificationExecutor<Application> {
    boolean existsByBuyerIdAndProjectId(Long buyerId, Long projectId);
    Optional<Application> findByBuyerIdAndProjectId(Long buyerId, Long projectId);
}