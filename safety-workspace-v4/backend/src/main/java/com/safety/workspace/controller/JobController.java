package com.safety.workspace.controller;

import com.safety.workspace.dto.ApiResponse;
import com.safety.workspace.dto.JobDTO;
import com.safety.workspace.service.JobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class JobController {
    private final JobService jobService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<JobDTO>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(jobService.getAllJobs()));
    }
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<JobDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(jobService.getJobById(id)));
    }
    @PostMapping
    public ResponseEntity<ApiResponse<JobDTO>> create(@Valid @RequestBody JobDTO dto) {
        return ResponseEntity.ok(ApiResponse.success(jobService.createJob(dto), "Job created"));
    }
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<JobDTO>> update(@PathVariable Long id, @Valid @RequestBody JobDTO dto) {
        return ResponseEntity.ok(ApiResponse.success(jobService.updateJob(id, dto), "Job updated"));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        jobService.deleteJob(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Job deleted. Users unassigned."));
    }
}
