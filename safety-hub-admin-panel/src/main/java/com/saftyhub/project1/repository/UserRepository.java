package com.saftyhub.project1.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.saftyhub.project1.model.Users;

public interface UserRepository extends JpaRepository<Users, Integer> {

    // Find user by username
    @Query("SELECT u FROM Users u WHERE u.username = :username")
    Optional<Users> findByUsername(@Param("username") String username);

    @Query("SELECT u FROM Users u WHERE u.rule.id = :roleId")
    List<Users> findByRoleId(@Param("roleId") int roleId);

    List<Users> findByRuleIsNull();

    // Custom query to fetch all users with job information eagerly loaded
    @Query("SELECT u FROM Users u LEFT JOIN FETCH u.job")
    List<Users> findAllWithJob();

   
}