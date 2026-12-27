package com.saftyhub.project1.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class TrainingPage {
    
    // مسار الصفحة الرئيسية
    @GetMapping({"/", "/index"})
    public String showIndexPage() {
        return "index"; // هيرجع ملف index.html
    }

    @GetMapping("/training")
    public String showTrainingPage() {
        return "training"; // هيرجع ملف training.html
    }
    
    @GetMapping("/login/trainingcoworker")
    public String showLoginPage() {
        return "trainingc"; 
    }
    
    @GetMapping("/fire_station")
    public String showFireStationPage() {
        return "fire_station"; 
    }
    
    @GetMapping("/safety_alerts")
    public String showSafetyAlertsPage() {
        return "safety_alerts"; 
    }
    
    @GetMapping("/first_aid")
    public String showFirstAidPage() {
        return "first_aid"; 
    }
}