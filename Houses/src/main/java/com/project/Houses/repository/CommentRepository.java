package com.project.Houses.repository;

import com.project.Houses.entity.Comment;
import com.project.Houses.entity.User;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByAuthorLoginContainingIgnoreCase(String login, Sort sort);
    void deleteByAuthor(User author);
}