package com.project.Houses.repository;

import com.project.Houses.entity.Application;
import com.project.Houses.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long>, JpaSpecificationExecutor<Application> {
    Optional<Application> findByBuyerIdAndProjectId(Long buyerId, Long projectId);
    List<Application> findByProject_Seller(User seller);
}