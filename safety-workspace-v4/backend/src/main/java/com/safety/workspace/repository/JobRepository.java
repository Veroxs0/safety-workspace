package com.safety.workspace.repository;

import com.safety.workspace.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByDepartmentId(Long departmentId);

    @Modifying
    @Query("UPDATE Job j SET j.department = null WHERE j.department.id = :departmentId")
    void nullifyDepartmentForJobs(Long departmentId);
}
