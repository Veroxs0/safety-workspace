# ðŸ›¡ SafeGuard Manager
**Workplace Safety Training Manager â€” Spring Boot + Thymeleaf**

---

## Architecture â€” Separation of Concerns

```
safeguard/
â”œâ”€â”€ pom.xml
â””â”€â”€ src/main/
    â”œâ”€â”€ java/com/safeguard/
    â”‚   â”œâ”€â”€ SafeGuardApplication.java        â† Entry point
    â”‚   â”‚
    â”‚   â”œâ”€â”€ model/                           â”€â”€ LAYER 1: Entities (JPA)
    â”‚   â”‚   â”œâ”€â”€ Employee.java                   Pure data model, no HTTP
    â”‚   â”‚   â”œâ”€â”€ Course.java
    â”‚   â”‚   â””â”€â”€ CourseEnrollment.java
    â”‚   â”‚
    â”‚   â”œâ”€â”€ repository/                      â”€â”€ LAYER 2: Data Access (Spring Data JPA)
    â”‚   â”‚   â”œâ”€â”€ EmployeeRepository.java         Only DB queries, nothing else
    â”‚   â”‚   â”œâ”€â”€ CourseRepository.java
    â”‚   â”‚   â””â”€â”€ CourseEnrollmentRepository.java
    â”‚   â”‚
    â”‚   â”œâ”€â”€ dto/                             â”€â”€ LAYER 3: Data Transfer Objects
    â”‚   â”‚   â”œâ”€â”€ EmployeeDto.java                View never sees raw entities
    â”‚   â”‚   â”œâ”€â”€ EnrollmentDto.java
    â”‚   â”‚   â”œâ”€â”€ ManagerActionDto.java           Inbound request payloads
    â”‚   â”‚   â””â”€â”€ EmployeeMapper.java             Entity â†” DTO conversion
    â”‚   â”‚
    â”‚   â”œâ”€â”€ service/                         â”€â”€ LAYER 4: Business Logic
    â”‚   â”‚   â””â”€â”€ EmployeeService.java            All rules live here, zero HTTP
    â”‚   â”‚
    â”‚   â”œâ”€â”€ controller/                      â”€â”€ LAYER 5: HTTP / Routing
    â”‚   â”‚   â””â”€â”€ DashboardController.java        Calls Service, passes DTOs to View
    â”‚   â”‚
    â”‚   â”œâ”€â”€ exception/                       â”€â”€ Cross-cutting: Error handling
    â”‚   â”‚   â”œâ”€â”€ ResourceNotFoundException.java
    â”‚   â”‚   â””â”€â”€ GlobalExceptionHandler.java
    â”‚   â”‚
    â”‚   â””â”€â”€ config/                          â”€â”€ Bootstrap / config
    â”‚       â””â”€â”€ DataSeeder.java                 Seeds demo data on startup
    â”‚
    â””â”€â”€ resources/
        â”œâ”€â”€ application.properties
        â”œâ”€â”€ templates/                       â”€â”€ LAYER 6: View (Thymeleaf HTML)
        â”‚   â”œâ”€â”€ pages/
        â”‚   â”‚   â”œâ”€â”€ dashboard.html              Main manager dashboard
        â”‚   â”‚   â””â”€â”€ employee-detail.html        Employee detail (iframe modal)
        â”‚   â””â”€â”€ error.html
        â””â”€â”€ static/
            â”œâ”€â”€ css/
            â”‚   â””â”€â”€ main.css                 â† All styling (dark/light, RTL/LTR)
            â””â”€â”€ js/
                â””â”€â”€ app.js                  â† Canvas animation, modal, toast, theme
```

---

## Features

| Feature | Details |
|---|---|
| **Employee Monitoring** | See all employees, their course progress, game progress, safety score |
| **Status Detection** | Active / Procrastinator (7+ days idle) / Completed â€” auto-computed |
| **Search & Filter** | By name (Arabic + English), department, status |
| **Drop Course** | Manager removes employee from a specific course |
| **Reset Progress** | Manager resets all course + game progress for an employee |
| **Update Deadline** | Manager sets a new training deadline |
| **Dark / Light Mode** | Toggle + persisted in `localStorage` |
| **Arabic / English** | Full RTL support, all labels bilingual |
| **Safety Background** | Animated safety symbols float in the canvas background |
| **Toast Notifications** | Server flash messages displayed after each action |

---

## Run

```bash
cd safeguard
mvn spring-boot:run
```

Then open: http://localhost:8080

---

## Production Database

Swap H2 for MySQL/PostgreSQL in `application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/safeguarddb
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD:}
spring.jpa.database-platform=org.hibernate.dialect.MySQL8Dialect
spring.jpa.hibernate.ddl-auto=update
```

Add driver to `pom.xml`:
```xml
<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
</dependency>
```
