package com.taxi.employee.service;

import com.taxi.employee.entity.Employee;
import com.taxi.employee.repository.EmployeeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class EmployeeServiceTest {

    @Mock
    private EmployeeRepository repository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private EmployeeService employeeService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void saveEmployee_Success() {
        Employee employee = new Employee();
        employee.setEmail("test@test.com");
        employee.setPassword("password");

        when(passwordEncoder.encode("password")).thenReturn("encodedPassword");
        when(repository.save(any(Employee.class))).thenReturn(employee);

        Employee result = employeeService.saveEmployee(employee);

        assertNotNull(result);
        assertEquals("encodedPassword", employee.getPassword());
        verify(repository, times(1)).save(employee);
    }

    @Test
    void getEmployee_Success() {
        Employee employee = new Employee();
        employee.setEmail("test@test.com");

        when(repository.findByEmail("test@test.com")).thenReturn(Optional.of(employee));

        Employee result = employeeService.getEmployee("test@test.com");

        assertNotNull(result);
        assertEquals("test@test.com", result.getEmail());
    }

    @Test
    void getEmployeeById_Success() {
        Employee employee = new Employee();
        employee.setId(1L);

        when(repository.findById(1L)).thenReturn(Optional.of(employee));

        Employee result = employeeService.getEmployeeById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
    }
}
