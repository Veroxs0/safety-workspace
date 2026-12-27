package com.safety.workspace.service;

import com.safety.workspace.dto.DepartmentDTO;
import com.safety.workspace.entity.Department;
import com.safety.workspace.repository.DepartmentRepository;
import com.safety.workspace.repository.JobRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DepartmentService {
    private final DepartmentRepository departmentRepository;
    private final JobRepository jobRepository;

    public List<DepartmentDTO> getAllDepartments() {
        return departmentRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public DepartmentDTO getDepartmentById(Long id) {
        return toDTO(departmentRepository.findById(id).orElseThrow(() -> new RuntimeException("Department not found: " + id)));
    }

    public DepartmentDTO createDepartment(DepartmentDTO dto) {
        if (departmentRepository.existsByName(dto.getName()))
            throw new RuntimeException("Department already exists: " + dto.getName());
        Department d = new Department();
        d.setName(dto.getName());
        d.setDescription(dto.getDescription());
        return toDTO(departmentRepository.save(d));
    }

    public DepartmentDTO updateDepartment(Long id, DepartmentDTO dto) {
        Department d = departmentRepository.findById(id).orElseThrow(() -> new RuntimeException("Department not found: " + id));
        d.setName(dto.getName());
        d.setDescription(dto.getDescription());
        return toDTO(departmentRepository.save(d));
    }

    @Transactional
    public void deleteDepartment(Long id) {
        departmentRepository.findById(id).orElseThrow(() -> new RuntimeException("Department not found: " + id));
        jobRepository.nullifyDepartmentForJobs(id);
        departmentRepository.deleteById(id);
    }

    private DepartmentDTO toDTO(Department d) {
        DepartmentDTO dto = new DepartmentDTO();
        dto.setId(d.getId());
        dto.setName(d.getName());
        dto.setDescription(d.getDescription());
        dto.setCreatedAt(d.getCreatedAt() != null ? d.getCreatedAt().toString() : null);
        dto.setJobCount(jobRepository.findByDepartmentId(d.getId()).size());
        return dto;
    }
}
