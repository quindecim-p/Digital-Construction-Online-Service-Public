package com.project.Houses.repository;

import com.project.Houses.entity.StageExpense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface StageExpenseRepository extends JpaRepository<StageExpense, Long> {}