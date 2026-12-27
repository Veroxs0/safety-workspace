package com.safeguard.dto;

import com.safeguard.model.CourseEnrollment;
import com.safeguard.model.Employee;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Converts Employee (users table) → DTO for the View layer.
 */
@Component
public class EmployeeMapper {

    public EmployeeDto.Summary toSummary(Employee emp) {
        long days = emp.getDaysSinceActive();
        double avg = emp.getAverageCourseProgress();
        int completed = (int) emp.getEnrollments().stream().filter(CourseEnrollment::isCompleted).count();
        boolean overdue = emp.getTrainingDeadline() != null
                && LocalDate.now().isAfter(emp.getTrainingDeadline())
                && emp.getComputedStatus() != Employee.EmployeeStatus.COMPLETED;

        return EmployeeDto.Summary.builder()
                .id(emp.getId())
                .name(emp.getName())
                .nameAr(emp.getNameAr() != null ? emp.getNameAr() : emp.getName())
                .avatarInitials(emp.getComputedAvatarInitials())
                .department(emp.getJobId() != null ? "Job #" + emp.getJobId() : "N/A")
                .departmentAr(emp.getJobId() != null ? "وظيفة #" + emp.getJobId() : "—")
                .status(emp.getComputedStatus())
                .gameProgress(emp.getGameProgress() != null ? emp.getGameProgress() : 0)
                .safetyScore(emp.getSafetyScore() != null ? emp.getSafetyScore() : 0)
                .avgCourseProgress(avg)
                .totalCourses(emp.getEnrollments().size())
                .completedCourses(completed)
                .lastActive(emp.getLastActive() != null ? emp.getLastActive() : emp.getCreatedAt())
                .daysSinceActive(days)
                .trainingDeadline(emp.getTrainingDeadline())
                .overdue(overdue)
                .build();
    }

    public EmployeeDto.Detail toDetail(Employee emp) {
        long days = emp.getDaysSinceActive();
        List<EnrollmentDto> enrollmentDtos = emp.getEnrollments().stream()
                .map(this::toEnrollmentDto)
                .toList();

        return EmployeeDto.Detail.builder()
                .id(emp.getId())
                .name(emp.getName())
                .nameAr(emp.getNameAr() != null ? emp.getNameAr() : emp.getName())
                .email(emp.getEmail())
                .avatarInitials(emp.getComputedAvatarInitials())
                .department(emp.getJobId() != null ? "Job #" + emp.getJobId() : "N/A")
                .departmentAr(emp.getJobId() != null ? "وظيفة #" + emp.getJobId() : "—")
                .status(emp.getComputedStatus())
                .gameProgress(emp.getGameProgress() != null ? emp.getGameProgress() : 0)
                .safetyScore(emp.getSafetyScore() != null ? emp.getSafetyScore() : 0)
                .lastActive(emp.getLastActive() != null ? emp.getLastActive() : LocalDateTime.now())
                .daysSinceActive(days)
                .trainingDeadline(emp.getTrainingDeadline())
                .enrollments(enrollmentDtos)
                .build();
    }

    public EnrollmentDto toEnrollmentDto(CourseEnrollment ce) {
        return EnrollmentDto.builder()
                .enrollmentId(ce.getId())
                .courseId(ce.getCourse().getId())
                .courseTitle(ce.getCourse().getTitle())
                .courseTitleAr(ce.getCourse().getTitleAr() != null ? ce.getCourse().getTitleAr() : ce.getCourse().getTitle())
                .courseIcon(ce.getCourse().getIconEmoji() != null ? ce.getCourse().getIconEmoji() : "📘")
                .progress(ce.getProgress() != null ? ce.getProgress() : 0)
                .completed(ce.isCompleted())
                .overdue(ce.isOverdue())
                .deadline(ce.getDeadline())
                .completedAt(ce.getCompletedAt())
                .enrolledAt(ce.getEnrolledAt())
                .build();
    }
}
