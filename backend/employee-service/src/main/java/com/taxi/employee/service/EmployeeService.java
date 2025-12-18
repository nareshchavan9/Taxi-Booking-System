package com.taxi.employee.service;

import com.taxi.employee.entity.Employee;
import com.taxi.employee.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository repository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    public Employee saveEmployee(Employee employee) {
        employee.setPassword(passwordEncoder.encode(employee.getPassword()));
        return repository.save(employee);
    }

    public String generateToken(String username) {
        // Fetch employee to get role and ID
        Optional<Employee> employee = repository.findByEmail(username);
        if (employee.isPresent()) {
            return jwtService.generateToken(username, employee.get().getRole(), employee.get().getId());
        }
        // Fallback or throw exception (for now just simple token)
        return jwtService.generateToken(username, "EMPLOYEE", 0L);
    }

    public void validateToken(String token) {
        jwtService.validateToken(token);
    }
    
    public Employee getEmployee(String email) {
        return repository.findByEmail(email).orElse(null);
    }

    public Employee getEmployeeById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public Employee updateEmployee(Long id, Employee employeeDetails) {
        Employee employee = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Employee not found"));
        
        employee.setName(employeeDetails.getName());
        employee.setEmail(employeeDetails.getEmail());
        if (employeeDetails.getPassword() != null && !employeeDetails.getPassword().isEmpty()) {
            employee.setPassword(passwordEncoder.encode(employeeDetails.getPassword()));
        }
        // Role update could be restricted but allowing for admin purposes
        if (employeeDetails.getRole() != null) {
            employee.setRole(employeeDetails.getRole());
        }
        
        return repository.save(employee);
    }

    public void deleteEmployee(Long id) {
        repository.deleteById(id);
    }

    public java.util.List<Employee> getAllEmployees() {
        return repository.findAll();
    }
}
