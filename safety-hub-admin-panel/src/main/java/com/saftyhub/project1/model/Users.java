package com.saftyhub.project1.model; // تأكدي من تعديل اسم الحزمة

import jakarta.persistence.*;
import lombok.NoArgsConstructor;
import java.time.LocalDate;


@NoArgsConstructor // مهم لـ JPA
@Table(name = "users")
@Entity
public class Users {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Integer id;

    @Column(name = "username", nullable = false)
    private String username;

    @Column(name = "phone_number")
    private String phoneNumber;

    @ManyToOne
    @JoinColumn(name = "job_id")
    private job_information job;
    
    @ManyToOne
    @JoinColumn(name = "rule_id") // ← ده العمود اللي في جدول users
    private Rules rule;

    @Column(name = "join_date", nullable = false) 
    private LocalDate joinDate;
    
    @Column(name = "profile_image_url", length = 500)
    private String profileImageUrl;
    
    // Getter for userId (maps to id column for backward compatibility)
    public Integer getUserId() {
        return id;
    }
    
    // Setter for userId (maps to id column for backward compatibility)
    public void setUserId(Integer userId) {
        this.id = userId;
    }
    
    // Explicit getters and setters
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }
    
    public String getPhoneNumber() {
        return phoneNumber;
    }
    
    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }
    
    public LocalDate getJoinDate() {
        return joinDate;
    }
    
    public void setJoinDate(LocalDate joinDate) {
        this.joinDate = joinDate;
    }
    
    public job_information getJob() {
        return job;
    }
    
    public void setJob(job_information job) {
        this.job = job;
    }
    
    public Rules getRule() {
        return rule;
    }
    
    public void setRule(Rules rule) {
        this.rule = rule;
    }
    
    public String getProfileImageUrl() {
        return profileImageUrl;
    }
    
    public void setProfileImageUrl(String profileImageUrl) {
        this.profileImageUrl = profileImageUrl;
    }
}