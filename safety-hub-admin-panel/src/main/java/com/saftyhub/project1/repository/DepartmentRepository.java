package com.saftyhub.project1.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.saftyhub.project1.model.departments;
import java.util.List;

public interface DepartmentRepository extends JpaRepository<departments, Integer> {
    List<departments> findAll();
}

