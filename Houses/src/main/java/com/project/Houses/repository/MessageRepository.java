package com.project.Houses.repository;

import com.project.Houses.entity.Application;
import com.project.Houses.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findByApplicationOrderBySentAtAsc(Application application);
}