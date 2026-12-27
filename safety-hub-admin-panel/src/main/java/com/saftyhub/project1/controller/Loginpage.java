package com.saftyhub.project1.controller;

import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.ui.Model;
import jakarta.servlet.http.HttpSession;
import com.saftyhub.project1.services.UserAutho;
import com.saftyhub.project1.model.Account_information;
import com.saftyhub.project1.model.Users;
import com.saftyhub.project1.model.Position;
import com.saftyhub.project1.repository.*;



@Controller
public class Loginpage {
    @Autowired
    private UserRepository rs;
    @Autowired
    private AccountRepository ac ;
    

    private UserAutho authService = new UserAutho();

    @GetMapping("/")
    public String showLoginPage() {
        return "Login"; 
    }

    
    @PostMapping("/login")
    public String handleLogin(@RequestParam("email") String email, 
                            @RequestParam("password")  String pass ,
                            HttpSession session,
                             Model model) {


        
        System.out.println("Login attempt - Email: " + email);
        
        
        // Step 1: Find account by email
        Optional<Account_information> accountOptional = ac.findByAccountEmail(email);
        if (accountOptional.isEmpty()) {
            System.out.println("Login failed - Email not found: " + email);
            model.addAttribute("error", "Invalid login credentials");
            return "Login";
        }
        
        Account_information account = accountOptional.get();
        Integer accountId = account.getAccountId();
        
        // Step 2: Check if user exists with this account_id
        Optional<Users> userOptional = rs.findById(accountId);
        if (userOptional.isEmpty()) {
            System.out.println("Login failed - User does not exist for Account ID: " + accountId);
            model.addAttribute("error", "Invalid login credentials");
            return "Login";
        }
        
        // Step 3: User exists, now verify password
        if (!account.getAccountPassword().equals(pass)) {
            System.out.println("Login failed - Invalid password for: " + email);
            model.addAttribute("error", "Invalid login credentials");
            return "Login";
        }
        
        // Step 4: Password is correct, get rule information
        Users user = userOptional.get();
        Position rulePosition = null;
        
        if (user.getRule() != null) {
            rulePosition = user.getRule().getPosition();
        }
        
        // Store account ID and rule position (as string) in session
        session.setAttribute("accountId", accountId);
        session.setAttribute("rulePosition", rulePosition != null ? rulePosition.name() : null);
        System.out.println("Login successful - Account ID: " + accountId + ", Rule Position: " + rulePosition);
        
        return "redirect:/index"; 
    }

    @GetMapping("/index")
    public String showDashboard(Model model, HttpSession session) {
        // Get account ID from session
        Integer accountId = (Integer) session.getAttribute("accountId");
        
        if (accountId == null) {
            // User not logged in, redirect to login
            return "redirect:/";
        }
        
        // Retrieve account and user information
        Optional<Account_information> accountOptional = ac.findById(accountId);
        if (accountOptional.isEmpty()) {
            return "redirect:/";
        }
        
        Account_information account = accountOptional.get();
        // Get the associated user
        Optional<Users> userOptional = rs.findById(accountId);
        
        String username = "User"; // Default value
        Position rulePosition = null;
        
        if (userOptional.isPresent()) {
            Users user = userOptional.get();
            username = user.getUsername();
            if (user.getRule() != null) {
                rulePosition = user.getRule().getPosition();
            }
        }
        
        // Get rule position from session (or from user if not in session)
        String sessionRulePositionStr = (String) session.getAttribute("rulePosition");
        if (sessionRulePositionStr == null && rulePosition != null) {
            session.setAttribute("rulePosition", rulePosition.name());
            sessionRulePositionStr = rulePosition.name();
        }
        
        // Check if user is manager based on rule position enum
        Position sessionRulePosition = null;
        if (sessionRulePositionStr != null) {
            try {
                sessionRulePosition = Position.valueOf(sessionRulePositionStr);
            } catch (IllegalArgumentException e) {
                // Invalid position value, ignore
            }
        }
        
        boolean isManager = (sessionRulePosition == Position.Manager);
        boolean isAdmin = (sessionRulePosition == Position.Admin);
        
        model.addAttribute("username", username);
        model.addAttribute("message", "Welcome! You are logged in.");
        model.addAttribute("isManager", isManager);
        model.addAttribute("isAdmin", isAdmin);
        model.addAttribute("rulePosition", sessionRulePositionStr);
        if (userOptional.isPresent()) {
            model.addAttribute("user", userOptional.get());
        }
        return "index"; 
    }

    @GetMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "redirect:/"; 
    }
}