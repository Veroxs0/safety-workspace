package com.saftyhub.project1.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Setter
@Getter
@NoArgsConstructor
@Table(name = "job_information")
public class job_information {
@Id
private int job_id ;

@Column(name = "job_title" , nullable = false )
private String job_title ;

@ManyToOne
@JoinColumn(name = "departement_id" , nullable = true)
public departments dep ;
    
    // Explicit getters (in case Lombok isn't processing)
    public int getJob_id() {
        return job_id;
    }
    
    public String getJob_title() {
        return job_title;
    }
    
    public departments getDep() {
        return dep;
    }
    
    // Explicit setters for fields with underscores
    public void setJob_title(String job_title) {
        this.job_title = job_title;
    }
    
    public void setDep(departments dep) {
        this.dep = dep;
    }
}
