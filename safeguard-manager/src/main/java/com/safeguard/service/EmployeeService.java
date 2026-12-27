package com.safeguard.service;

import com.safeguard.dto.EmployeeDto;
import com.safeguard.dto.EmployeeMapper;
import com.safeguard.exception.ResourceNotFoundException;
import com.safeguard.model.CourseEnrollment;
import com.safeguard.model.Employee;
import com.safeguard.repository.CourseEnrollmentRepository;
import com.safeguard.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EmployeeService {

    private final EmployeeRepository employeeRepo;
    private final CourseEnrollmentRepository enrollmentRepo;
    private final EmployeeMapper mapper;

    // ─── Queries ──────────────────────────────────────────────────────────────

    public List<EmployeeDto.Summary> getAllSummaries() {
        return employeeRepo.findAll().stream()
                .map(mapper::toSummary)
                .collect(Collectors.toList());
    }

    public EmployeeDto.Detail getDetail(Long id) {
        return mapper.toDetail(findOrThrow(id));
    }

    public List<EmployeeDto.Summary> searchAndFilter(String query, String department, String status) {
        // Fetch from DB
        List<Employee> employees = (query == null || query.isBlank())
                ? employeeRepo.findAll()
                : employeeRepo.searchByName(query);

        // Status filter (computed in-memory)
        if (status != null && !status.isBlank() && !status.equalsIgnoreCase("ALL")) {
            Employee.EmployeeStatus statusEnum;
            try { statusEnum = Employee.EmployeeStatus.valueOf(status.toUpperCase()); }
            catch (IllegalArgumentException e) { statusEnum = null; }
            if (statusEnum != null) {
                final Employee.EmployeeStatus fs = statusEnum;
                employees = employees.stream()
                        .filter(e -> e.getComputedStatus() == fs)
                        .collect(Collectors.toList());
            }
        }

        return employees.stream().map(mapper::toSummary).collect(Collectors.toList());
    }

    public EmployeeDto.Stats getStats() {
        List<Employee> all = employeeRepo.findAll();
        long active = all.stream().filter(e -> e.getComputedStatus() == Employee.EmployeeStatus.ACTIVE).count();
        long proc   = all.stream().filter(e -> e.getComputedStatus() == Employee.EmployeeStatus.PROCRASTINATOR).count();
        long comp   = all.stream().filter(e -> e.getComputedStatus() == Employee.EmployeeStatus.COMPLETED).count();
        double avgScore = all.stream().mapToInt(e -> e.getSafetyScore() != null ? e.getSafetyScore() : 0).average().orElse(0);
        double rate = all.isEmpty() ? 0 : (comp * 100.0 / all.size());

        return EmployeeDto.Stats.builder()
                .totalEmployees(all.size())
                .activeLearners(active)
                .procrastinators(proc)
                .completedAll(comp)
                .overallCompletionRate(Math.round(rate * 10.0) / 10.0)
                .avgSafetyScore(Math.round(avgScore * 10.0) / 10.0)
                .build();
    }

    // ─── Manager Actions ──────────────────────────────────────────────────────

    @Transactional
    public void dropCourse(Long employeeId, Long courseId) {
        findOrThrow(employeeId);
        enrollmentRepo.deleteByEmployeeIdAndCourseId(employeeId, courseId);
        log.info("Dropped employee {} from course {}", employeeId, courseId);
    }

    @Transactional
    public void resetProgress(Long employeeId) {
        Employee emp = findOrThrow(employeeId);
        enrollmentRepo.resetAllProgressForEmployee(employeeId);
        emp.setGameProgress(0);
        emp.setSafetyScore(0);
        employeeRepo.save(emp);
        log.info("Reset all progress for employee {}", employeeId);
    }

    @Transactional
    public void updateDeadline(Long employeeId, LocalDate deadline) {
        Employee emp = findOrThrow(employeeId);
        emp.setTrainingDeadline(deadline);
        emp.getEnrollments().stream()
                .filter(e -> !e.isCompleted())
                .forEach(e -> e.setDeadline(deadline));
        employeeRepo.save(emp);
        log.info("Updated deadline for employee {} to {}", employeeId, deadline);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private Employee findOrThrow(Long id) {
        return employeeRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + id));
    }
}
