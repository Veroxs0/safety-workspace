package com.safety.workspace.service;

import com.safety.workspace.dto.UserDTO;
import com.safety.workspace.entity.Job;
import com.safety.workspace.entity.Role;
import com.safety.workspace.entity.User;
import com.safety.workspace.repository.JobRepository;
import com.safety.workspace.repository.RoleRepository;
import com.safety.workspace.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final RoleRepository roleRepository;

    public List<UserDTO> getAllUsers() {
        return userRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<UserDTO> getAllManagers() {
        return userRepository.findByIsManagerTrue().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public UserDTO getUserById(Long id) {
        return toDTO(userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found: " + id)));
    }

    public UserDTO createUser(UserDTO dto) {
        if (userRepository.existsByEmail(dto.getEmail()))
            throw new RuntimeException("Email already exists: " + dto.getEmail());
        return toDTO(userRepository.save(fromDTO(dto, new User())));
    }

    public UserDTO updateUser(Long id, UserDTO dto) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found: " + id));
        return toDTO(userRepository.save(fromDTO(dto, user)));
    }

    public void deleteUser(Long id) {
        userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found: " + id));
        userRepository.deleteById(id);
    }

    private User fromDTO(UserDTO dto, User user) {
        user.setFirstName(dto.getFirstName());
        user.setLastName(dto.getLastName());
        user.setEmail(dto.getEmail());
        user.setPhone(dto.getPhone());
        user.setStatus(dto.getStatus() != null ? dto.getStatus() : "ACTIVE");
        user.setIsManager(dto.getIsManager() != null ? dto.getIsManager() : false);
        user.setJob(dto.getJobId() != null ? jobRepository.findById(dto.getJobId()).orElse(null) : null);
        user.setRole(dto.getRoleId() != null ? roleRepository.findById(dto.getRoleId()).orElse(null) : null);
        return user;
    }

    public UserDTO toDTO(User u) {
        UserDTO dto = new UserDTO();
        dto.setId(u.getId());
        dto.setFirstName(u.getFirstName());
        dto.setLastName(u.getLastName());
        dto.setEmail(u.getEmail());
        dto.setPhone(u.getPhone());
        dto.setStatus(u.getStatus());
        dto.setIsManager(u.getIsManager());
        dto.setCreatedAt(u.getCreatedAt() != null ? u.getCreatedAt().toString() : null);
        dto.setUpdatedAt(u.getUpdatedAt() != null ? u.getUpdatedAt().toString() : null);
        if (u.getJob() != null) { dto.setJobId(u.getJob().getId()); dto.setJobTitle(u.getJob().getTitle()); }
        if (u.getRole() != null) { dto.setRoleId(u.getRole().getId()); dto.setRoleName(u.getRole().getName()); }
        return dto;
    }
}
