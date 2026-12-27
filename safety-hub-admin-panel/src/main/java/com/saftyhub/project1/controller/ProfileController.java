package com.saftyhub.project1.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import com.saftyhub.project1.model.Users;
import com.saftyhub.project1.model.Account_information;
import com.saftyhub.project1.repository.UserRepository;
import com.saftyhub.project1.repository.AccountRepository;
import com.saftyhub.project1.services.ValidationService;
import jakarta.servlet.http.HttpSession;
import java.util.Optional;

@Controller
@RequestMapping("/profile")
public class ProfileController {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private AccountRepository accountRepository;
    
    @Autowired
    private ValidationService validationService;
    
    @GetMapping
    public String showProfile(Model model, HttpSession session) {
        Integer accountId = (Integer) session.getAttribute("accountId");
        if (accountId == null) {
            return "redirect:/";
        }
        
        Optional<Users> userOptional = userRepository.findById(accountId);
        Optional<Account_information> accountOptional = accountRepository.findById(accountId);
        
        if (userOptional.isEmpty() || accountOptional.isEmpty()) {
            return "redirect:/";
        }
        
        Users user = userOptional.get();
        Account_information account = accountOptional.get();
        
        // Calculate progress summary
        int completedCourses = 0; 
        int activeTrainings = 0; 
        int totalHours = 0; 
        int achievements = 0; 
        
        model.addAttribute("user", user);
        model.addAttribute("account", account);
        model.addAttribute("completedCourses", completedCourses);
        model.addAttribute("activeTrainings", activeTrainings);
        model.addAttribute("totalHours", totalHours);
        model.addAttribute("achievements", achievements);
        
        return "profile";
    }
    
    @PostMapping("/updateImage")
    public String updateProfileImage(
            @RequestParam("profileImageUrl") String profileImageUrl,
            HttpSession session,
            Model model) {
        Integer accountId = (Integer) session.getAttribute("accountId");
        if (accountId == null) {
            return "redirect:/";
        }
        
        Optional<Users> userOptional = userRepository.findById(accountId);
        if (userOptional.isEmpty()) {
            model.addAttribute("errorMessage", "User not found.");
            return "redirect:/profile";
        }
        
        Users user = userOptional.get();
        user.setProfileImageUrl(profileImageUrl);
        userRepository.save(user);
        
        model.addAttribute("successMessage", "Profile image updated successfully!");
        return "redirect:/profile";
    }
    
    @PostMapping("/updateAccount")
    public String updateAccountSettings(
            @RequestParam(value = "email", required = false) String email,
            @RequestParam(value = "currentPassword", required = false) String currentPassword,
            @RequestParam(value = "newPassword", required = false) String newPassword,
            HttpSession session,
            Model model) {
        Integer accountId = (Integer) session.getAttribute("accountId");
        if (accountId == null) {
            return "redirect:/";
        }
        
        Optional<Account_information> accountOptional = accountRepository.findById(accountId);
        if (accountOptional.isEmpty()) {
            model.addAttribute("errorMessage", "Account not found.");
            return "redirect:/profile";
        }
        
        Account_information account = accountOptional.get();
        
        if (email != null && !email.isEmpty()) {
            Optional<Account_information> existingAccount = accountRepository.findByAccountEmail(email);
            if (existingAccount.isPresent() && existingAccount.get().getAccountId() != accountId) {
                model.addAttribute("errorMessage", "Email already exists.");
                return "redirect:/profile";
            }
            account.setAccountEmail(email);
        }
        
        if (newPassword != null && !newPassword.isEmpty()) {
            if (currentPassword == null || !currentPassword.equals(account.getAccountPassword())) {
                model.addAttribute("errorMessage", "Current password is incorrect.");
                return "redirect:/profile";
            }
            if (!validationService.isValidPassword(newPassword)) {
                model.addAttribute("errorMessage", validationService.getPasswordErrorMessage());
                return "redirect:/profile";
            }
            account.setAccountPassword(newPassword);
        }
        
        accountRepository.save(account);
        model.addAttribute("successMessage", "Account settings updated successfully!");
        return "redirect:/profile";
    }
}