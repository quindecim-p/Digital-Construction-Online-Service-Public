package com.project.Houses.repository;

import com.project.Houses.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long>, JpaSpecificationExecutor<Application> {
    Optional<Application> findByBuyerIdAndProjectId(Long buyerId, Long projectId);
    @Query("SELECT a FROM Application a " +
            "JOIN FETCH a.buyer buyer JOIN FETCH buyer.personalData " +
            "JOIN FETCH a.project project JOIN FETCH project.seller seller JOIN FETCH seller.personalData " +
            "WHERE a.chatId = :chatId")
    Optional<Application> findByChatId(@Param("chatId") UUID chatId);
}