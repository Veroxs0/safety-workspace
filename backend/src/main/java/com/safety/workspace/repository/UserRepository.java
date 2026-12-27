package com.safety.workspace.repository;

import com.safety.workspace.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByIsManagerTrue();

    @Query("SELECT u FROM User u WHERE u.isManager = true")
    List<User> findManagers();

    @Modifying
    @Query("UPDATE User u SET u.job = null WHERE u.job.id = :jobId")
    void nullifyJobForUsers(Long jobId);

    @Modifying
    @Query("UPDATE User u SET u.role = null WHERE u.role.id = :roleId")
    void nullifyRoleForUsers(Long roleId);
}
