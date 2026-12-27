package com.safeguard.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * DataSeeder is DISABLED.
 * Data comes from the real safety_workspace database (users, courses, course_enrollments tables).
 * To re-enable demo data, uncomment and implement the run() method.
 */
@Slf4j
@Component
public class DataSeeder implements CommandLineRunner {

    @Override
    public void run(String... args) {
        log.info("DataSeeder: using real database — no seeding required.");
    }
}
