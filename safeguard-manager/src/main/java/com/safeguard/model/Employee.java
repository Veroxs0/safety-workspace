package com.safeguard.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Mapped to the existing 'users' table in safety_workspace DB.
 * Uses the real columns: first_name, last_name, email, status, is_manager, job_id, role_id
 * Plus the columns we added: name_ar, avatar_initials, last_active, training_deadline, game_progress, safety_score
 */
@Entity
@Table(name = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(name = "last_name", nullable = false)
    private String lastName;

    @Email
    @Column(unique = true, nullable = false)
    private String email;

    @Column(name = "status")
    private String status;

    @Column(name = "is_manager")
    private Boolean isManager;

    @Column(name = "job_id")
    private Long jobId;

    @Column(name = "role_id")
    private Long roleId;

    // ─── Extended columns (added via ALTER TABLE) ─────────────────────────────
    @Column(name = "name_ar")
    private String nameAr;

    @Column(name = "avatar_initials", length = 3)
    private String avatarInitials;

    @Column(name = "last_active")
    private LocalDateTime lastActive;

    @Column(name = "training_deadline")
    private LocalDate trainingDeadline;

    @Column(name = "game_progress")
    @Builder.Default
    private Integer gameProgress = 0;

    @Column(name = "safety_score")
    @Builder.Default
    private Integer safetyScore = 0;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "employee", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<CourseEnrollment> enrollments = new ArrayList<>();

    // ─── Computed helpers ─────────────────────────────────────────────────────

    @Transient
    public String getName() {
        return (firstName != null ? firstName : "") + " " + (lastName != null ? lastName : "");
    }

    @Transient
    public EmployeeStatus getComputedStatus() {
        long daysSinceActive = lastActive != null
                ? java.time.Duration.between(lastActive, LocalDateTime.now()).toDays()
                : 999;
        double avgProgress = enrollments.isEmpty() ? 0 :
                enrollments.stream().mapToInt(CourseEnrollment::getProgress).average().orElse(0);
        if (avgProgress >= 100 && gameProgress != null && gameProgress >= 100) return EmployeeStatus.COMPLETED;
        if (daysSinceActive > 7) return EmployeeStatus.PROCRASTINATOR;
        return EmployeeStatus.ACTIVE;
    }

    @Transient
    public long getDaysSinceActive() {
        if (lastActive == null) return 999;
        return java.time.Duration.between(lastActive, LocalDateTime.now()).toDays();
    }

    @Transient
    public double getAverageCourseProgress() {
        return enrollments.isEmpty() ? 0 :
                enrollments.stream().mapToInt(CourseEnrollment::getProgress).average().orElse(0);
    }

    @Transient
    public String getComputedAvatarInitials() {
        if (avatarInitials != null && !avatarInitials.isBlank()) return avatarInitials;
        String f = firstName != null && !firstName.isEmpty() ? String.valueOf(firstName.charAt(0)) : "";
        String l = lastName  != null && !lastName.isEmpty()  ? String.valueOf(lastName.charAt(0))  : "";
        return (f + l).toUpperCase();
    }

    @Transient
    public String getDepartment() {
        // Will be resolved via job → department in the mapper
        return "N/A";
    }

    public enum Department {
        MANUFACTURING, LOGISTICS, MAINTENANCE, HR, OPERATIONS
    }

    public enum EmployeeStatus {
        ACTIVE, PROCRASTINATOR, COMPLETED
    }
}
