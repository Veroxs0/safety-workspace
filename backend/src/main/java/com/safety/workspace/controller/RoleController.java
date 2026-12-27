package com.safety.workspace.controller;

import com.safety.workspace.dto.ApiResponse;
import com.safety.workspace.dto.RoleDTO;
import com.safety.workspace.service.RoleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/roles")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class RoleController {
    private final RoleService roleService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<RoleDTO>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(roleService.getAllRoles()));
    }
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RoleDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(roleService.getRoleById(id)));
    }
    @PostMapping
    public ResponseEntity<ApiResponse<RoleDTO>> create(@Valid @RequestBody RoleDTO dto) {
        return ResponseEntity.ok(ApiResponse.success(roleService.createRole(dto), "Role created"));
    }
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<RoleDTO>> update(@PathVariable Long id, @Valid @RequestBody RoleDTO dto) {
        return ResponseEntity.ok(ApiResponse.success(roleService.updateRole(id, dto), "Role updated"));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        roleService.deleteRole(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Role deleted. Users unassigned."));
    }
}
