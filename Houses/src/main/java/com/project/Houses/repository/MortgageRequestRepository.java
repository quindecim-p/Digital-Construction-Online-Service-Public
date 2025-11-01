package com.project.Houses.repository;

import com.project.Houses.entity.MortgageRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MortgageRequestRepository extends JpaRepository<MortgageRequest, Long> {
}