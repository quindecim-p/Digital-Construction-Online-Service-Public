package com.project.Houses.repository;

import com.project.Houses.entity.FaqItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FaqRepository extends JpaRepository<FaqItem, Long> {
    List<FaqItem> findAllByOrderByDisplayOrderAsc();
}