package com.saftyhub.project1.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.saftyhub.project1.model.Rules;
import com.saftyhub.project1.model.Position;

public interface RulesRepository extends JpaRepository<Rules, Integer> {
    
    Optional<Rules> findByPosition(Position position);

    @Query("SELECT MAX(r.id) FROM Rules r")
    Integer findMaxId();
}

