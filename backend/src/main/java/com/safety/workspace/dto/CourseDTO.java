package com.safety.workspace.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.util.List;

@Data
public class CourseDTO {
    private Long id;
    @NotBlank private String title;
    private String description;
    private String category;
    private String level;
    private String status;
    private String thumbnailUrl;
    private String createdAt;
    private String updatedAt;
    private int moduleCount;
    private List<CourseModuleDTO> modules;
}
