package com.safety.workspace.service;

import com.safety.workspace.dto.JobDTO;
import com.safety.workspace.entity.Department;
import com.safety.workspace.entity.Job;
import com.safety.workspace.repository.DepartmentRepository;
import com.safety.workspace.repository.JobRepository;
import com.safety.workspace.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobService {
    private final JobRepository jobRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;

    public List<JobDTO> getAllJobs() {
        return jobRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public JobDTO getJobById(Long id) {
        return toDTO(jobRepository.findById(id).orElseThrow(() -> new RuntimeException("Job not found: " + id)));
    }

    public JobDTO createJob(JobDTO dto) {
        Job job = new Job();
        job.setTitle(dto.getTitle());
        job.setDescription(dto.getDescription());
        if (dto.getDepartmentId() != null)
            job.setDepartment(departmentRepository.findById(dto.getDepartmentId()).orElse(null));
        return toDTO(jobRepository.save(job));
    }

    public JobDTO updateJob(Long id, JobDTO dto) {
        Job job = jobRepository.findById(id).orElseThrow(() -> new RuntimeException("Job not found: " + id));
        job.setTitle(dto.getTitle());
        job.setDescription(dto.getDescription());
        job.setDepartment(dto.getDepartmentId() != null ? departmentRepository.findById(dto.getDepartmentId()).orElse(null) : null);
        return toDTO(jobRepository.save(job));
    }

    @Transactional
    public void deleteJob(Long id) {
        jobRepository.findById(id).orElseThrow(() -> new RuntimeException("Job not found: " + id));
        userRepository.nullifyJobForUsers(id);
        jobRepository.deleteById(id);
    }

    private JobDTO toDTO(Job j) {
        JobDTO dto = new JobDTO();
        dto.setId(j.getId());
        dto.setTitle(j.getTitle());
        dto.setDescription(j.getDescription());
        dto.setCreatedAt(j.getCreatedAt() != null ? j.getCreatedAt().toString() : null);
        if (j.getDepartment() != null) {
            dto.setDepartmentId(j.getDepartment().getId());
            dto.setDepartmentName(j.getDepartment().getName());
        }
        return dto;
    }
}
