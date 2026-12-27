package com.safety.workspace.service;

import com.safety.workspace.dto.CourseDTO;
import com.safety.workspace.dto.CourseModuleDTO;
import com.safety.workspace.entity.Course;
import com.safety.workspace.entity.CourseModule;
import com.safety.workspace.repository.CourseModuleRepository;
import com.safety.workspace.repository.CourseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseService {
    private final CourseRepository courseRepository;
    private final CourseModuleRepository courseModuleRepository;

    @Value("${app.upload.dir:./uploads}")
    private String uploadDir;

    public List<CourseDTO> getAllCourses() {
        return courseRepository.findAll().stream().map(this::toCourseDTO).collect(Collectors.toList());
    }

    public CourseDTO getCourseById(Long id) {
        Course c = courseRepository.findById(id).orElseThrow(() -> new RuntimeException("Course not found: " + id));
        CourseDTO dto = toCourseDTO(c);
        dto.setModules(courseModuleRepository.findByCourseIdOrderByOrderIndexAsc(id).stream().map(this::toModuleDTO).collect(Collectors.toList()));
        return dto;
    }

    public CourseDTO createCourse(CourseDTO dto) {
        Course c = new Course();
        c.setTitle(dto.getTitle()); c.setDescription(dto.getDescription());
        c.setCategory(dto.getCategory()); c.setLevel(dto.getLevel());
        c.setStatus(dto.getStatus() != null ? dto.getStatus() : "DRAFT");
        return toCourseDTO(courseRepository.save(c));
    }

    public CourseDTO updateCourse(Long id, CourseDTO dto) {
        Course c = courseRepository.findById(id).orElseThrow(() -> new RuntimeException("Course not found: " + id));
        c.setTitle(dto.getTitle()); c.setDescription(dto.getDescription());
        c.setCategory(dto.getCategory()); c.setLevel(dto.getLevel()); c.setStatus(dto.getStatus());
        return toCourseDTO(courseRepository.save(c));
    }

    public void deleteCourse(Long id) {
        courseRepository.findById(id).orElseThrow(() -> new RuntimeException("Course not found: " + id));
        courseRepository.deleteById(id);
    }

    public List<CourseModuleDTO> getModulesByCourse(Long courseId) {
        return courseModuleRepository.findByCourseIdOrderByOrderIndexAsc(courseId).stream().map(this::toModuleDTO).collect(Collectors.toList());
    }

    public CourseModuleDTO getModuleById(Long id) {
        return toModuleDTO(courseModuleRepository.findById(id).orElseThrow(() -> new RuntimeException("Module not found: " + id)));
    }

    public CourseModuleDTO createModuleWithLink(Long courseId, CourseModuleDTO dto) {
        Course course = courseRepository.findById(courseId).orElseThrow(() -> new RuntimeException("Course not found: " + courseId));
        CourseModule m = new CourseModule();
        m.setCourse(course); m.setTitle(dto.getTitle()); m.setDescription(dto.getDescription());
        m.setVideoType("VIDEO_LINK"); m.setVideoSource(dto.getVideoSource());
        m.setDurationSeconds(dto.getDurationSeconds());
        m.setOrderIndex(dto.getOrderIndex() != null ? dto.getOrderIndex() : getNextOrder(courseId));
        return toModuleDTO(courseModuleRepository.save(m));
    }

    public CourseModuleDTO createModuleWithUpload(Long courseId, String title, String description,
                                                   Integer durationSeconds, Integer orderIndex,
                                                   MultipartFile videoFile) throws IOException {
        Course course = courseRepository.findById(courseId).orElseThrow(() -> new RuntimeException("Course not found: " + courseId));
        Path dir = Paths.get(uploadDir, "courses", courseId.toString(), "videos");
        Files.createDirectories(dir);
        String filename = UUID.randomUUID() + "_" + videoFile.getOriginalFilename();
        Path filePath = dir.resolve(filename);
        videoFile.transferTo(filePath.toFile());
        CourseModule m = new CourseModule();
        m.setCourse(course); m.setTitle(title); m.setDescription(description);
        m.setVideoType("VIDEO_UPLOAD"); m.setVideoSource(filePath.toString());
        m.setVideoFilename(videoFile.getOriginalFilename());
        m.setDurationSeconds(durationSeconds);
        m.setOrderIndex(orderIndex != null ? orderIndex : getNextOrder(courseId));
        return toModuleDTO(courseModuleRepository.save(m));
    }

    public CourseModuleDTO updateModule(Long id, CourseModuleDTO dto) {
        CourseModule m = courseModuleRepository.findById(id).orElseThrow(() -> new RuntimeException("Module not found: " + id));
        m.setTitle(dto.getTitle()); m.setDescription(dto.getDescription());
        m.setOrderIndex(dto.getOrderIndex()); m.setDurationSeconds(dto.getDurationSeconds());
        if (dto.getVideoType() != null) { m.setVideoType(dto.getVideoType()); m.setVideoSource(dto.getVideoSource()); }
        return toModuleDTO(courseModuleRepository.save(m));
    }

    public void deleteModule(Long id) {
        courseModuleRepository.findById(id).orElseThrow(() -> new RuntimeException("Module not found: " + id));
        courseModuleRepository.deleteById(id);
    }

    private int getNextOrder(Long courseId) {
        List<CourseModule> list = courseModuleRepository.findByCourseIdOrderByOrderIndexAsc(courseId);
        return list.isEmpty() ? 1 : list.get(list.size() - 1).getOrderIndex() + 1;
    }

    private CourseDTO toCourseDTO(Course c) {
        CourseDTO dto = new CourseDTO();
        dto.setId(c.getId()); dto.setTitle(c.getTitle()); dto.setDescription(c.getDescription());
        dto.setCategory(c.getCategory()); dto.setLevel(c.getLevel()); dto.setStatus(c.getStatus());
        dto.setCreatedAt(c.getCreatedAt() != null ? c.getCreatedAt().toString() : null);
        dto.setUpdatedAt(c.getUpdatedAt() != null ? c.getUpdatedAt().toString() : null);
        dto.setModuleCount(c.getModules() != null ? c.getModules().size() : 0);
        return dto;
    }

    private CourseModuleDTO toModuleDTO(CourseModule m) {
        CourseModuleDTO dto = new CourseModuleDTO();
        dto.setId(m.getId()); dto.setTitle(m.getTitle()); dto.setDescription(m.getDescription());
        dto.setVideoType(m.getVideoType()); dto.setVideoSource(m.getVideoSource());
        dto.setVideoFilename(m.getVideoFilename()); dto.setDurationSeconds(m.getDurationSeconds());
        dto.setOrderIndex(m.getOrderIndex()); dto.setCourseId(m.getCourse().getId());
        dto.setCreatedAt(m.getCreatedAt() != null ? m.getCreatedAt().toString() : null);
        return dto;
    }
}
