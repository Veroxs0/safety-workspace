package com.safeguard.repository;

import com.safeguard.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    // Search by first_name or last_name (case-insensitive, supports Arabic name_ar too)
    @Query("SELECT e FROM Employee e WHERE " +
           "LOWER(CONCAT(e.firstName, ' ', e.lastName)) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "(e.nameAr IS NOT NULL AND e.nameAr LIKE CONCAT('%', :query, '%'))")
    List<Employee> searchByName(@Param("query") String query);

    // Search + filter by jobId (department proxy)
    @Query("SELECT e FROM Employee e WHERE " +
           "(LOWER(CONCAT(e.firstName, ' ', e.lastName)) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "(e.nameAr IS NOT NULL AND e.nameAr LIKE CONCAT('%', :query, '%')))")
    List<Employee> searchByNameOnly(@Param("query") String query);

    // Find by role
    List<Employee> findByRoleId(Long roleId);

    // Find managers
    List<Employee> findByIsManagerTrue();
}
