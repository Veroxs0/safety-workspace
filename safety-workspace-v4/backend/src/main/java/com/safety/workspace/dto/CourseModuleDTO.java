package com.safety.workspace.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CourseModuleDTO {
    private Long id;
    @NotBlank private String title;
    private String description;
    private String videoType;
    private String videoSource;
    private String videoFilename;
    private Integer durationSeconds;
    private Integer orderIndex;
    private Long courseId;
    private String createdAt;
}
