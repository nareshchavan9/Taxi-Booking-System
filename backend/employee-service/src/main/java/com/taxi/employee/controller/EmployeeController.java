package com.taxi.employee.controller;

import com.taxi.employee.dto.AuthRequest;
import com.taxi.employee.entity.Employee;
import com.taxi.employee.service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/employees")
public class EmployeeController {
    
    private static final org.slf4j.Logger logger = org.slf4j.LoggerFactory.getLogger(EmployeeController.class);

    @Autowired
    private EmployeeService service;

    @Autowired
    private AuthenticationManager authenticationManager;

    @PostMapping("/register")
    public Employee addNewUser(@RequestBody Employee employee) {
        return service.saveEmployee(employee);
    }

    @PostMapping("/login")
    public String getToken(@RequestBody AuthRequest authRequest) {
        Authentication authenticate = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(authRequest.getUsername(), authRequest.getPassword()));
        if (authenticate.isAuthenticated()) {
            return service.generateToken(authRequest.getUsername());
        } else {
            throw new RuntimeException("invalid access");
        }
    }

    @GetMapping("/validate")
    public String validateToken(@RequestParam("token") String token) {
        service.validateToken(token);
        return "Token is valid";
    }
    
    @GetMapping("/{email:.+}")
    public Employee getEmployee(@PathVariable String email) {
        return service.getEmployee(email);
    }

    @GetMapping("/id/{id}")
    public Employee getEmployeeById(@PathVariable Long id) {
        logger.info("Received request for employee ID: " + id);
        Employee emp = service.getEmployeeById(id);
        logger.info("Found employee: " + emp);
        return emp;
    }

    @GetMapping
    public java.util.List<Employee> getAllEmployees() {
        return service.getAllEmployees();
    }

    @PutMapping("/{id}")
    public Employee updateEmployee(@PathVariable Long id, @RequestBody Employee employee) {
        return service.updateEmployee(id, employee);
    }

    @DeleteMapping("/{id}")
    public String deleteEmployee(@PathVariable Long id) {
        service.deleteEmployee(id);
        return "Employee deleted successfully";
    }
}
