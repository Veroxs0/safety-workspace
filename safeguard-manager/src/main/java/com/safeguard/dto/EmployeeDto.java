package com.safeguard.dto;

import com.safeguard.model.Employee;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Data Transfer Objects — keeps the Service/Controller layer decoupled from JPA entities.
 * The View only ever receives DTOs, never raw entities.
 */
public class EmployeeDto {

    // ─── Summary row shown in the main table ─────────────────────────────────
    @Data
    @Builder
    public static class Summary {
        private Long id;
        private String name;
        private String nameAr;
        private String avatarInitials;
        private String department;
        private String departmentAr;
        private Employee.EmployeeStatus status;
        private int gameProgress;
        private int safetyScore;
        private double avgCourseProgress;
        private int totalCourses;
        private int completedCourses;
        private LocalDateTime lastActive;
        private long daysSinceActive;
        private LocalDate trainingDeadline;
        private boolean overdue;
    }

    // ─── Full details shown in the modal / detail page ────────────────────────
    @Data
    @Builder
    public static class Detail {
        private Long id;
        private String name;
        private String nameAr;
        private String email;
        private String avatarInitials;
        private String department;
        private String departmentAr;
        private Employee.EmployeeStatus status;
        private int gameProgress;
        private int safetyScore;
        private LocalDateTime lastActive;
        private long daysSinceActive;
        private LocalDate trainingDeadline;
        private List<EnrollmentDto> enrollments;
    }

    // ─── Stats for the top KPI cards ─────────────────────────────────────────
    @Data
    @Builder
    public static class Stats {
        private long totalEmployees;
        private long activeLearners;
        private long procrastinators;
        private long completedAll;
        private double overallCompletionRate;
        private double avgSafetyScore;
    }
}
