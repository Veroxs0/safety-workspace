package com.safeguard.controller;

import com.safeguard.dto.EmployeeDto;
import com.safeguard.dto.ManagerActionDto;
import com.safeguard.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.List;

@Slf4j
@Controller
@RequiredArgsConstructor
public class DashboardController {

    private final EmployeeService employeeService;

    // ─── Dashboard ────────────────────────────────────────────────────────────
    @GetMapping("/")
    public String dashboard(
            @RequestParam(defaultValue = "") String query,
            @RequestParam(defaultValue = "ALL") String department,
            @RequestParam(defaultValue = "ALL") String status,
            @RequestParam(defaultValue = "en") String lang,
            @RequestParam(defaultValue = "light") String theme,
            Model model) {

        EmployeeDto.Stats stats = employeeService.getStats();
        List<EmployeeDto.Summary> employees = employeeService.searchAndFilter(query, department, status);

        model.addAttribute("stats", stats);
        model.addAttribute("employees", employees);
        model.addAttribute("query", query);
        model.addAttribute("department", department);
        model.addAttribute("status", status);
        model.addAttribute("lang", lang);
        model.addAttribute("theme", theme);
        model.addAttribute("activePage", "dashboard");

        return "pages/dashboard";
    }

    // ─── Employees Page ───────────────────────────────────────────────────────
    @GetMapping("/employees")
    public String employees(
            @RequestParam(defaultValue = "") String query,
            @RequestParam(defaultValue = "ALL") String department,
            @RequestParam(defaultValue = "ALL") String status,
            @RequestParam(defaultValue = "en") String lang,
            @RequestParam(defaultValue = "light") String theme,
            Model model) {

        List<EmployeeDto.Summary> employees = employeeService.searchAndFilter(query, department, status);
        model.addAttribute("employees", employees);
        model.addAttribute("query", query);
        model.addAttribute("department", department);
        model.addAttribute("status", status);
        model.addAttribute("lang", lang);
        model.addAttribute("theme", theme);
        model.addAttribute("activePage", "employees");

        return "pages/employees";
    }

    // ─── Courses Page ─────────────────────────────────────────────────────────
    @GetMapping("/courses")
    public String courses(
            @RequestParam(defaultValue = "en") String lang,
            @RequestParam(defaultValue = "light") String theme,
            Model model) {

        model.addAttribute("lang", lang);
        model.addAttribute("theme", theme);
        model.addAttribute("activePage", "courses");
        return "pages/courses";
    }

    // ─── Games Page ───────────────────────────────────────────────────────────
    @GetMapping("/games")
    public String games(
            @RequestParam(defaultValue = "en") String lang,
            @RequestParam(defaultValue = "light") String theme,
            Model model) {

        model.addAttribute("lang", lang);
        model.addAttribute("theme", theme);
        model.addAttribute("activePage", "games");
        return "pages/games";
    }

    // ─── Reports Page ─────────────────────────────────────────────────────────
    @GetMapping("/reports")
    public String reports(
            @RequestParam(defaultValue = "en") String lang,
            @RequestParam(defaultValue = "light") String theme,
            Model model) {

        EmployeeDto.Stats stats = employeeService.getStats();
        model.addAttribute("stats", stats);
        model.addAttribute("lang", lang);
        model.addAttribute("theme", theme);
        model.addAttribute("activePage", "reports");
        return "pages/reports";
    }

    // ─── Employee Detail ──────────────────────────────────────────────────────
    @GetMapping("/employees/{id}/detail")
    public String employeeDetail(@PathVariable Long id,
                                  @RequestParam(defaultValue = "en") String lang,
                                  @RequestParam(defaultValue = "light") String theme,
                                  Model model) {
        EmployeeDto.Detail detail = employeeService.getDetail(id);
        model.addAttribute("employee", detail);
        model.addAttribute("lang", lang);
        model.addAttribute("theme", theme);
        return "pages/employee-detail";
    }

    // ─── Manager Actions ──────────────────────────────────────────────────────
    @PostMapping("/employees/{id}/drop-course/{courseId}")
    public String dropCourse(@PathVariable Long id,
                              @PathVariable Long courseId,
                              @RequestParam(defaultValue = "en") String lang,
                              @RequestParam(defaultValue = "light") String theme,
                              RedirectAttributes ra) {
        employeeService.dropCourse(id, courseId);
        ra.addFlashAttribute("toast",
                lang.equals("ar") ? "تم إلغاء تسجيل الموظف من الدورة" : "Employee dropped from course");
        return redirect("/", lang, theme);
    }

    @PostMapping("/employees/{id}/reset-progress")
    public String resetProgress(@PathVariable Long id,
                                 @RequestParam(defaultValue = "en") String lang,
                                 @RequestParam(defaultValue = "light") String theme,
                                 RedirectAttributes ra) {
        employeeService.resetProgress(id);
        ra.addFlashAttribute("toast",
                lang.equals("ar") ? "تم إعادة تعيين التقدم" : "Progress has been reset");
        return redirect("/", lang, theme);
    }

    @PostMapping("/employees/{id}/update-deadline")
    public String updateDeadline(@PathVariable Long id,
                                  @Valid @ModelAttribute ManagerActionDto.UpdateDeadlineRequest req,
                                  @RequestParam(defaultValue = "en") String lang,
                                  @RequestParam(defaultValue = "light") String theme,
                                  RedirectAttributes ra) {
        employeeService.updateDeadline(id, req.getDeadline());
        ra.addFlashAttribute("toast",
                lang.equals("ar") ? "تم تحديث الموعد النهائي" : "Deadline updated successfully");
        return redirect("/", lang, theme);
    }

    private String redirect(String path, String lang, String theme) {
        return "redirect:" + path + "?lang=" + lang + "&theme=" + theme;
    }
}
