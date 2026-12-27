package com.safety.workspace.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class JobDTO {
    private Long id;
    @NotBlank private String title;
    private String description;
    private Long departmentId;
    private String departmentName;
    private String createdAt;
}
