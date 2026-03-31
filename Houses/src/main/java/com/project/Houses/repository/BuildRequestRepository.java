package com.project.Houses.repository;

import com.project.Houses.entity.BuildRequest;
import com.project.Houses.enums.BuildRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BuildRequestRepository extends JpaRepository<BuildRequest, Long> {
    List<BuildRequest> findAllByStatusOrderByCreatedAtDesc(BuildRequestStatus status);
    List<BuildRequest> findAllByBuyerIdOrderByCreatedAtDesc(Long buyerId);
}