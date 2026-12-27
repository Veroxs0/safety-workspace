package com.safety.workspace.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UserDTO {
    private Long id;
    @NotBlank private String firstName;
    @NotBlank private String lastName;
    @Email @NotBlank private String email;
    private String phone;
    private String status;
    private Long jobId;
    private String jobTitle;
    private Long roleId;
    private String roleName;
    private Boolean isManager;
    private String createdAt;
    private String updatedAt;
}
