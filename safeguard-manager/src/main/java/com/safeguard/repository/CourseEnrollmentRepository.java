package com.safeguard.repository;

import com.safeguard.model.CourseEnrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseEnrollmentRepository extends JpaRepository<CourseEnrollment, Long> {

    List<CourseEnrollment> findByEmployeeId(Long employeeId);

    Optional<CourseEnrollment> findByEmployeeIdAndCourseId(Long employeeId, Long courseId);

    @Modifying
    @Query("DELETE FROM CourseEnrollment ce WHERE ce.employee.id = :employeeId AND ce.course.id = :courseId")
    void deleteByEmployeeIdAndCourseId(@Param("employeeId") Long employeeId,
                                        @Param("courseId") Long courseId);

    @Modifying
    @Query("UPDATE CourseEnrollment ce SET ce.progress = 0, ce.completedAt = NULL WHERE ce.employee.id = :employeeId")
    void resetAllProgressForEmployee(@Param("employeeId") Long employeeId);

    @Query("SELECT COUNT(ce) FROM CourseEnrollment ce WHERE ce.progress = 100")
    long countCompleted();

    @Query("SELECT AVG(ce.progress) FROM CourseEnrollment ce")
    Double averageProgress();
}
