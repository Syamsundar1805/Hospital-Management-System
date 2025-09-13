package com.hospital.management.controller;

import com.hospital.management.dto.*;
import com.hospital.management.service.AuthService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /* ------------------------------------------------------
     *                PATIENT REGISTRATION
     * ------------------------------------------------------ */
    @PostMapping("/register/patient")
    public ResponseEntity<String> registerPatient(@Valid @RequestBody RegisterRequest request) {
        logger.info("Registering new patient with email: {}", request.getEmail());
        String response = authService.registerPatient(request);
        return ResponseEntity.ok(response);
    }

    /* ------------------------------------------------------
     *                ADMIN REGISTRATION
     * ------------------------------------------------------ */
    @PostMapping("/register/admin")
    public ResponseEntity<String> registerAdmin(@Valid @RequestBody RegisterRequest request) {
        logger.info("Registering new admin with email: {}", request.getEmail());
        String response = authService.registerAdmin(request);
        return ResponseEntity.ok(response);
    }

    /* ------------------------------------------------------
     *                OTP VERIFICATION
     * ------------------------------------------------------ */
    @PostMapping("/verify-otp")
    public ResponseEntity<String> verifyOtp(@Valid @RequestBody OtpRequest request) {
        logger.info("Verifying OTP for email: {}", request.getEmail());
        String response = authService.verifyOtp(request.getEmail(), request.getOtp());
        return ResponseEntity.ok(response);
    }

    /* ------------------------------------------------------
     *                LOGIN FOR ALL USERS (Admin, Patient)
     * ------------------------------------------------------ */
    @PostMapping("/login")
    public ResponseEntity<TokenResponse> login(@Valid @RequestBody LoginRequest request) {
        logger.info("Attempting login for email: {}", request.getEmail());
        TokenResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    /* ------------------------------------------------------
     *                DOCTOR LOGIN
     * ------------------------------------------------------ */
    @PostMapping("/login/doctor")
    public ResponseEntity<?> loginDoctor(@Valid @RequestBody DoctorLoginRequest request) {
        logger.info("Doctor login attempt | email: {} | uniqueId: {}", request.getEmail(), request.getUniqueId());
        try {
            TokenResponse response = authService.loginDoctor(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.error("Doctor login failed for email {}: {}", request.getEmail(), e.getMessage());
            return ResponseEntity.status(401).body(e.getMessage());
        } catch (Exception e) {
            logger.error("Unexpected error during doctor login | email {}: {}", request.getEmail(), e.getMessage(), e);
            return ResponseEntity.status(500).body("Internal Server Error");
        }
    }

    /* ------------------------------------------------------
     *                PHARMACY LOGIN
     * ------------------------------------------------------ */
    @PostMapping("/login/pharmacy")
    public ResponseEntity<?> loginPharmacy(@Valid @RequestBody PharmacyLoginRequest request) {
        logger.info("Pharmacy login attempt | email: {} | uniqueId: {}", request.getEmail(), request.getUniqueId());
        try {
            TokenResponse response = authService.loginPharmacy(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.error("Pharmacy login failed for email {}: {}", request.getEmail(), e.getMessage());
            return ResponseEntity.status(401).body(e.getMessage());
        } catch (Exception e) {
            logger.error("Unexpected error during pharmacy login | email {}: {}", request.getEmail(), e.getMessage(), e);
            return ResponseEntity.status(500).body("Internal Server Error");
        }
    }

    /* ------------------------------------------------------
     *                REFRESH TOKEN
     * ------------------------------------------------------ */
    @PostMapping("/refresh-token")
    public ResponseEntity<TokenResponse> refreshToken(@RequestParam String refreshToken) {
        logger.info("Refreshing JWT token");
        TokenResponse response = authService.refreshToken(refreshToken);
        return ResponseEntity.ok(response);
    }

    /* ------------------------------------------------------
     *                CREATE DOCTOR BY ADMIN
     * ------------------------------------------------------ */
    @PostMapping("/create/doctor")
    public ResponseEntity<String> createDoctor(@Valid @RequestBody CreateDoctorRequest request) {
        logger.info("Admin creating new doctor | email: {} | uniqueId: {}", request.getEmail(), request.getUniqueId());
        String response = authService.createDoctorByAdmin(request);
        return ResponseEntity.ok(response);
    }

    /* ------------------------------------------------------
     *                CREATE PHARMACY BY ADMIN
     * ------------------------------------------------------ */
    @PostMapping("/create/pharmacy")
    public ResponseEntity<String> createPharmacy(@Valid @RequestBody CreatePharmacyRequest request) {
        logger.info("Admin creating new pharmacy | email: {} | uniqueId: {}", request.getEmail(), request.getUniqueId());
        String response = authService.createPharmacyByAdmin(request);
        return ResponseEntity.ok(response);
    }
}