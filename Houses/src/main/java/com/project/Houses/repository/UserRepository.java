package com.project.Houses.repository;

import com.project.Houses.entity.User;
import com.project.Houses.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {
    Optional<User> findByLogin(String login);
    Optional<User> findByPersonalDataEmail(String email);
    Optional<User> findByPasswordResetToken(String token);

    boolean existsByLogin(String login);
    boolean existsByPersonalDataEmail(String email);
    boolean existsByPersonalDataPhoneNumber(String phoneNumber);

    long countByRole(Role role);
    long countByLockedTrue();
}