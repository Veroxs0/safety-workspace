package com.safety.workspace.service;

import com.safety.workspace.dto.RoleDTO;
import com.safety.workspace.entity.Role;
import com.safety.workspace.repository.RoleRepository;
import com.safety.workspace.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoleService {
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;

    public List<RoleDTO> getAllRoles() {
        return roleRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public RoleDTO getRoleById(Long id) {
        return toDTO(roleRepository.findById(id).orElseThrow(() -> new RuntimeException("Role not found: " + id)));
    }

    public RoleDTO createRole(RoleDTO dto) {
        if (roleRepository.existsByName(dto.getName()))
            throw new RuntimeException("Role already exists: " + dto.getName());
        Role r = new Role();
        r.setName(dto.getName());
        r.setDescription(dto.getDescription());
        return toDTO(roleRepository.save(r));
    }

    public RoleDTO updateRole(Long id, RoleDTO dto) {
        Role r = roleRepository.findById(id).orElseThrow(() -> new RuntimeException("Role not found: " + id));
        r.setName(dto.getName());
        r.setDescription(dto.getDescription());
        return toDTO(roleRepository.save(r));
    }

    @Transactional
    public void deleteRole(Long id) {
        roleRepository.findById(id).orElseThrow(() -> new RuntimeException("Role not found: " + id));
        userRepository.nullifyRoleForUsers(id);
        roleRepository.deleteById(id);
    }

    private RoleDTO toDTO(Role r) {
        RoleDTO dto = new RoleDTO();
        dto.setId(r.getId());
        dto.setName(r.getName());
        dto.setDescription(r.getDescription());
        dto.setCreatedAt(r.getCreatedAt() != null ? r.getCreatedAt().toString() : null);
        return dto;
    }
}
