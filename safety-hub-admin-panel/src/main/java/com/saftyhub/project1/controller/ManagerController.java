package com.saftyhub.project1.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import com.saftyhub.project1.services.ManagerService;
import com.saftyhub.project1.services.ValidationService;
import com.saftyhub.project1.model.Users;
import com.saftyhub.project1.model.Account_information;
import com.saftyhub.project1.model.Position;
import com.saftyhub.project1.repository.UserRepository;
import com.saftyhub.project1.repository.AccountRepository;
import jakarta.servlet.http.HttpSession;
import java.util.List;
import java.util.Optional;

@Controller
@RequestMapping("/manager")
public class ManagerController {
    
    @Autowired
    private ManagerService managerService;
    
    @Autowired
    private ValidationService validationService;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private AccountRepository accountRepository;
    
    // Display manager control page
    @GetMapping
    public String showManagerPage(Model model, HttpSession session) {
        // Check if user is logged in
        Integer accountId = (Integer) session.getAttribute("accountId");
        if (accountId == null) {
            return "redirect:/";
        }
        
        // Check if user is manager based on rule position enum
        String rulePositionStr = (String) session.getAttribute("rulePosition");
        Position rulePosition = null;
        if (rulePositionStr != null) {
            try {
                rulePosition = Position.valueOf(rulePositionStr);
            } catch (IllegalArgumentException e) {
                // Invalid position value
            }
        }
        if (rulePosition != Position.Manager) {
            // Not a manager, redirect to index
            return "redirect:/index";
        }
        
        List<Users> users = managerService.getAllUsers();
        model.addAttribute("users", users);
        model.addAttribute("jobs", managerService.getAllJobs());
        return "manager";
    }
    
    // Delete user
    @PostMapping("/delete")
    public String deleteUser(@RequestParam("userId") int userId, Model model, HttpSession session) {
        // Check authorization
        if (!isManager(session)) {
            return "redirect:/index";
        }
        boolean deleted = managerService.deleteUser(userId);
        if (deleted) {
            model.addAttribute("successMessage", "User deleted successfully!");
        } else {
            model.addAttribute("errorMessage", "Failed to delete user.");
        }
        return "redirect:/manager";
    }
    
    // Register new employee
    @PostMapping("/register")
    public String registerEmployee(
            @RequestParam("username") String username,
            @RequestParam("phoneNumber") String phoneNumber,
            @RequestParam("jobId") String jobIdStr,
            @RequestParam("email") String email,
            @RequestParam("password") String password,
            Model model, HttpSession session) {
        // Check authorization
        if (!isManager(session)) {
            return "redirect:/index";
        }
        
        // Parse jobId
        int jobId = 0;
        try {
            jobId = Integer.parseInt(jobIdStr);
        } catch (NumberFormatException e) {
            // jobIdStr is empty or invalid
        }

        // Preserve form values
        model.addAttribute("registerUsername", username);
        model.addAttribute("registerPhone", phoneNumber);
        model.addAttribute("registerJobId", jobId);
        model.addAttribute("registerEmail", email);

        // Validation with field-specific errors
        boolean hasErrors = false;
        Optional<Users> existingUser = userRepository.findByUsername(username);
        if (existingUser.isPresent()) {
            model.addAttribute("usernameError", "Username already exists. Please choose a different username.");
            hasErrors = true;
        }

        Optional<Account_information> existingAccount = accountRepository.findByAccountEmail(email);
        if (existingAccount.isPresent()) {
            model.addAttribute("emailError", "Email already exists. Please use a different email.");
            hasErrors = true;
        }

        if (!validationService.isValidPassword(password)) {
            model.addAttribute("passwordError", validationService.getPasswordErrorMessage());
            hasErrors = true;
        }

        if (jobId <= 0) {
            model.addAttribute("jobIdError", "Please select a job.");
            hasErrors = true;
        }
        
        if (hasErrors) {
            model.addAttribute("users", managerService.getAllUsers());
            model.addAttribute("jobs", managerService.getAllJobs());
            return "manager";
        }
        
        try {
            boolean registered = managerService.registerEmployee(username, phoneNumber, jobId, email, password);
            if (registered) {
                model.addAttribute("successMessage", "Employee registered successfully!");
                // Clear form values on success
                model.addAttribute("registerUsername", "");
                model.addAttribute("registerPhone", "");
                model.addAttribute("registerJobId", 0);
                model.addAttribute("registerEmail", "");
            } else {
                model.addAttribute("errorMessage", "Failed to register employee. Invalid job ID.");
            }
        } catch (Exception e) {
            e.printStackTrace();
            model.addAttribute("errorMessage", "Failed to register employee: " + e.getMessage());
        }
        model.addAttribute("users", managerService.getAllUsers());
        model.addAttribute("jobs", managerService.getAllJobs());
        return "manager";
    }
    
    // Update user information
    @PostMapping("/update")
    public String updateUser(
            @RequestParam("userId") int userId,
            @RequestParam("username") String username,
            @RequestParam("phoneNumber") String phoneNumber,
            @RequestParam("jobId") String jobIdStr,
            @RequestParam("email") String email,
            @RequestParam(value = "password", required = false) String password,
            Model model, HttpSession session) {
        // Check authorization
        if (!isManager(session)) {
            return "redirect:/index";
        }
        
        // Parse jobId
        int jobId = 0;
        try {
            jobId = Integer.parseInt(jobIdStr);
        } catch (NumberFormatException e) {
            // jobIdStr is empty or invalid
        }

        // Validation with field-specific errors
        boolean hasErrors = false;
        Optional<Users> existingUser = userRepository.findByUsername(username);
        if (existingUser.isPresent() && existingUser.get().getUserId() != userId) {
            model.addAttribute("updateUsernameError", "Username already exists. Please choose a different username.");
            hasErrors = true;
        }

        Optional<Account_information> existingAccount = accountRepository.findByAccountEmail(email);
        if (existingAccount.isPresent() && existingAccount.get().getAccountId() != userId) {
            model.addAttribute("updateEmailError", "Email already exists. Please use a different email.");
            hasErrors = true;
        }

        if (password != null && !password.isEmpty() && !validationService.isValidPassword(password)) {
            model.addAttribute("updatePasswordError", validationService.getPasswordErrorMessage());
            hasErrors = true;
        }
        
        if (hasErrors) {
            model.addAttribute("users", managerService.getAllUsers());
            model.addAttribute("jobs", managerService.getAllJobs());
            return "manager";
        }
        
        boolean updated = managerService.updateUser(userId, username, phoneNumber, jobId, email, password);
        if (updated) {
            model.addAttribute("successMessage", "User information updated successfully!");
        } else {
            model.addAttribute("errorMessage", "Failed to update user information.");
        }
        return "redirect:/manager";
    }
    
    // Get user data for editing (AJAX endpoint)
    @GetMapping("/user/{userId}")
    @ResponseBody
    public UserData getUserData(@PathVariable int userId, HttpSession session) {
        // Check authorization
        if (!isManager(session)) {
            return null;
        }
        var userOpt = managerService.getUserById(userId);
        var accountOpt = managerService.getAccountByUserId(userId);
        
        if (userOpt.isPresent() && accountOpt.isPresent()) {
            Users user = userOpt.get();
            Account_information account = accountOpt.get();
            
            UserData data = new UserData();
            data.setUserId(user.getUserId());
            data.setUsername(user.getUsername());
            data.setPhoneNumber(user.getPhoneNumber());
            data.setEmail(account.getAccountEmail());
            data.setJobId(user.getJob() != null ? user.getJob().getJob_id() : 0);
            return data;
        }
        return null;
    }
    
    // Inner class for JSON response
    public static class UserData {
        private int userId;
        private String username;
        private String phoneNumber;
        private String email;
        private int jobId;
        
        // Getters and setters
        public int getUserId() { return userId; }
        public void setUserId(int userId) { this.userId = userId; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPhoneNumber() { return phoneNumber; }
        public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public int getJobId() { return jobId; }
        public void setJobId(int jobId) { this.jobId = jobId; }
    }
    
    // Helper method to check if user is manager
    private boolean isManager(HttpSession session) {
        Integer accountId = (Integer) session.getAttribute("accountId");
        if (accountId == null) {
            return false;
        }
        
        // Check if rule position is Manager enum
        String rulePositionStr = (String) session.getAttribute("rulePosition");
        if (rulePositionStr == null) {
            return false;
        }
        
        try {
            Position rulePosition = Position.valueOf(rulePositionStr);
            return rulePosition == Position.Manager;
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}

