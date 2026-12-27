package com.safety.workspace.controller;

import com.safety.workspace.dto.ApiResponse;
import com.safety.workspace.dto.CourseDTO;
import com.safety.workspace.dto.CourseModuleDTO;
import com.safety.workspace.service.CourseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CourseController {
    private final CourseService courseService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CourseDTO>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(courseService.getAllCourses()));
    }
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CourseDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(courseService.getCourseById(id)));
    }
    @PostMapping
    public ResponseEntity<ApiResponse<CourseDTO>> create(@Valid @RequestBody CourseDTO dto) {
        return ResponseEntity.ok(ApiResponse.success(courseService.createCourse(dto), "Course created"));
    }
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CourseDTO>> update(@PathVariable Long id, @Valid @RequestBody CourseDTO dto) {
        return ResponseEntity.ok(ApiResponse.success(courseService.updateCourse(id, dto), "Course updated"));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Course deleted"));
    }

    @GetMapping("/{courseId}/modules")
    public ResponseEntity<ApiResponse<List<CourseModuleDTO>>> getModules(@PathVariable Long courseId) {
        return ResponseEntity.ok(ApiResponse.success(courseService.getModulesByCourse(courseId)));
    }
    @GetMapping("/modules/{id}")
    public ResponseEntity<ApiResponse<CourseModuleDTO>> getModule(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(courseService.getModuleById(id)));
    }
    @PostMapping("/{courseId}/modules/link")
    public ResponseEntity<ApiResponse<CourseModuleDTO>> createLink(@PathVariable Long courseId, @Valid @RequestBody CourseModuleDTO dto) {
        return ResponseEntity.ok(ApiResponse.success(courseService.createModuleWithLink(courseId, dto), "Module created"));
    }
    @PostMapping(value = "/{courseId}/modules/upload", consumes = "multipart/form-data")
    public ResponseEntity<ApiResponse<CourseModuleDTO>> createUpload(
            @PathVariable Long courseId,
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "durationSeconds", required = false) Integer durationSeconds,
            @RequestParam(value = "orderIndex", required = false) Integer orderIndex,
            @RequestParam("videoFile") MultipartFile videoFile) throws IOException {
        return ResponseEntity.ok(ApiResponse.success(courseService.createModuleWithUpload(courseId, title, description, durationSeconds, orderIndex, videoFile), "Module uploaded"));
    }
    @PutMapping("/modules/{id}")
    public ResponseEntity<ApiResponse<CourseModuleDTO>> updateModule(@PathVariable Long id, @RequestBody CourseModuleDTO dto) {
        return ResponseEntity.ok(ApiResponse.success(courseService.updateModule(id, dto), "Module updated"));
    }
    @DeleteMapping("/modules/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteModule(@PathVariable Long id) {
        courseService.deleteModule(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Module deleted"));
    }
}
