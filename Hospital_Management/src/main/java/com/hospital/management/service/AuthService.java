package com.hospital.management.service;

import com.hospital.management.dto.*;
import com.hospital.management.exception.DuplicateResourceException;
import com.hospital.management.model.*;
import com.hospital.management.model.User;
import com.hospital.management.repository.*;
import com.hospital.management.config.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.ZonedDateTime;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class AuthService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final PharmacyRepository pharmacyRepository;
    private final AuthDetailsRepository authDetailsRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final JavaMailSender mailSender;
    private final RedisTemplate<String, Object> redisTemplate;

    public AuthService(UserRepository userRepository,
                       PatientRepository patientRepository,
                       DoctorRepository doctorRepository,
                       PharmacyRepository pharmacyRepository,
                       AuthDetailsRepository authDetailsRepository,
                       PasswordEncoder passwordEncoder,
                       @Lazy AuthenticationManager authenticationManager,
                       JwtUtil jwtUtil,
                       JavaMailSender mailSender,
                       RedisTemplate<String, Object> redisTemplate) {
        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.authDetailsRepository = authDetailsRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.mailSender = mailSender;
        this.redisTemplate = redisTemplate;
    }

    /* ------------------------------------------------------
     *                PATIENT REGISTRATION
     * ------------------------------------------------------ */
    public String registerPatient(@Valid RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent() ||
            userRepository.findByContact(request.getContact()).isPresent()) {
            throw new DuplicateResourceException("Email or contact already exists");
        }

        Patient patient = Patient.builder()
                .name(request.getName())
                .dob(request.getDob())
                .contact(request.getContact())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .gender(request.getGender())
                .emergencyContactName(request.getEmergencyContactName())
                .emergencyContactPhone(request.getEmergencyContactPhone())
                .role(Role.PATIENT)
                .active(false)
                .createdAt(ZonedDateTime.now())
                .updatedAt(ZonedDateTime.now())
                .build();

        patientRepository.save(patient);

        User user = User.builder()
                .name(patient.getName())
                .email(patient.getEmail())
                .contact(patient.getContact())
                .password(patient.getPassword())
                .role(Role.PATIENT)
                .active(false)
                .createdAt(ZonedDateTime.now())
                .updatedAt(ZonedDateTime.now())
                .build();

        userRepository.save(user);

        sendOtp(patient.getEmail());
        return "Patient registered successfully. OTP sent for verification.";
    }

    /* ------------------------------------------------------
     *                ADMIN REGISTRATION
     * ------------------------------------------------------ */
    public String registerAdmin(@Valid RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent() ||
            userRepository.findByContact(request.getContact()).isPresent()) {
            throw new DuplicateResourceException("Email or contact already exists");
        }

        User admin = User.builder()
                .name(request.getName())
                .contact(request.getContact())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.ADMIN)
                .active(false)
                .createdAt(ZonedDateTime.now())
                .updatedAt(ZonedDateTime.now())
                .build();

        userRepository.save(admin);

        sendOtp(admin.getEmail());
        return "Admin registered successfully. OTP sent for verification.";
    }

    /* ------------------------------------------------------
     *                CREATE PHARMACY BY ADMIN
     * ------------------------------------------------------ */
    public String createPharmacyByAdmin(@Valid CreatePharmacyRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent() ||
            pharmacyRepository.findByEmail(request.getEmail()).isPresent() ||
            userRepository.findByContact(request.getContact()).isPresent() ||
            pharmacyRepository.findByContact(request.getContact()).isPresent() ||
            pharmacyRepository.findByUniqueId(request.getUniqueId()).isPresent()) {
            throw new DuplicateResourceException("Email, contact, or unique ID already exists");
        }

        Pharmacy pharmacy = Pharmacy.builder()
                .name(request.getName())
                .email(request.getEmail())
                .contact(request.getContact())
                .address(request.getAddress())
                .uniqueId(request.getUniqueId())
                .gender(request.getGender())
                .role(Role.PHARMACY)
                .active(true)
                .createdAt(ZonedDateTime.now())
                .updatedAt(ZonedDateTime.now())
                .build();

        pharmacyRepository.save(pharmacy);

        User user = User.builder()
                .name(pharmacy.getName())
                .email(pharmacy.getEmail())
                .contact(pharmacy.getContact())
                .password(passwordEncoder.encode(request.getUniqueId()))
                .role(Role.PHARMACY)
                .active(true)
                .createdAt(ZonedDateTime.now())
                .updatedAt(ZonedDateTime.now())
                .build();

        userRepository.save(user);

        return "Pharmacy created successfully. Pharmacy can login with email and uniqueId as password.";
    }

    /* ------------------------------------------------------
     *                CREATE DOCTOR BY ADMIN
     * ------------------------------------------------------ */
    public String createDoctorByAdmin(@Valid CreateDoctorRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent() ||
            doctorRepository.findByEmail(request.getEmail()).isPresent() ||
            userRepository.findByContact(request.getContact()).isPresent() ||
            doctorRepository.findByContact(request.getContact()).isPresent() ||
            doctorRepository.findByUniqueId(request.getUniqueId()).isPresent()) {
            throw new DuplicateResourceException("Email, contact, or unique ID already exists");
        }

        Doctor doctor = Doctor.builder()
                .name(request.getName())
                .email(request.getEmail())
                .contact(request.getContact())
                .uniqueId(request.getUniqueId())
                .role(Role.DOCTOR)
                .active(true)
                .createdAt(ZonedDateTime.now())
                .updatedAt(ZonedDateTime.now())
                .build();

        doctorRepository.save(doctor);

        User user = User.builder()
                .name(doctor.getName())
                .email(doctor.getEmail())
                .contact(doctor.getContact())
                .password(passwordEncoder.encode(request.getUniqueId()))
                .role(Role.DOCTOR)
                .active(true)
                .createdAt(ZonedDateTime.now())
                .updatedAt(ZonedDateTime.now())
                .build();

        userRepository.save(user);

        return "Doctor created successfully. Doctor can login with email and uniqueId as password.";
    }

    /* ------------------------------------------------------
     *                OTP GENERATION AND VERIFICATION
     * ------------------------------------------------------ */
    private void sendOtp(String email) {
        String otp = String.format("%06d", (int) (Math.random() * 999999));
        redisTemplate.opsForValue().set("OTP:" + email, otp, 10, TimeUnit.MINUTES);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("OTP Verification");
        message.setText("Your OTP is: " + otp + ". It expires in 10 minutes.");
        mailSender.send(message);
    }

    public String verifyOtp(String email, String otp) {
        String storedOtp = (String) redisTemplate.opsForValue().get("OTP:" + email);
        if (storedOtp == null || !storedOtp.equals(otp)) {
            throw new RuntimeException("Invalid or expired OTP");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        user.setActive(true);
        user.setUpdatedAt(ZonedDateTime.now());
        userRepository.save(user);

        // Activate corresponding role-specific entity
        if (user.getRole() == Role.PATIENT) {
            patientRepository.findByEmail(email).ifPresent(patient -> {
                patient.setActive(true);
                patient.setUpdatedAt(ZonedDateTime.now());
                patientRepository.save(patient);
            });
        } else if (user.getRole() == Role.ADMIN) {
            user.setActive(true);
            user.setUpdatedAt(ZonedDateTime.now());
            userRepository.save(user);
        }

        redisTemplate.delete("OTP:" + email);
        return "OTP verified successfully. Account activated.";
    }

    /* ------------------------------------------------------
     *                LOGIN FOR ALL ROLES
     * ------------------------------------------------------ */
    public TokenResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        UserDetails userDetails = loadUserByUsername(request.getEmail());

        var roles = userDetails.getAuthorities().stream()
                .map(auth -> auth.getAuthority().replace("ROLE_", ""))
                .collect(Collectors.toList());

        String accessToken = jwtUtil.generateToken(userDetails.getUsername(), roles);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails.getUsername(), roles);

        User user = userRepository.findByEmail(request.getEmail()).orElseThrow();
        AuthDetails authDetails = AuthDetails.builder()
                .userId(user.getId())
                .refreshToken(refreshToken)
                .refreshTokenExpiryDate(ZonedDateTime.now().plusDays(7))
                .lastLoginDate(ZonedDateTime.now())
                .createdDate(ZonedDateTime.now())
                .build();

        authDetailsRepository.save(authDetails);
        return new TokenResponse(accessToken, refreshToken);
    }

    /* ------------------------------------------------------
     *                DOCTOR LOGIN
     * ------------------------------------------------------ */
    public TokenResponse loginDoctor(DoctorLoginRequest request) {
        String email = request.getEmail();
        String uniqueId = request.getUniqueId();

        Doctor doctor = doctorRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(uniqueId, user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        UserDetails userDetails = loadUserByUsername(email);

        var roles = userDetails.getAuthorities().stream()
                .map(auth -> auth.getAuthority().replace("ROLE_", ""))
                .collect(Collectors.toList());

        String accessToken = jwtUtil.generateToken(userDetails.getUsername(), roles);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails.getUsername(), roles);

        AuthDetails authDetails = AuthDetails.builder()
                .userId(doctor.getId())
                .refreshToken(refreshToken)
                .refreshTokenExpiryDate(ZonedDateTime.now().plusDays(7))
                .lastLoginDate(ZonedDateTime.now())
                .createdDate(ZonedDateTime.now())
                .build();
        authDetailsRepository.save(authDetails);

        return new TokenResponse(accessToken, refreshToken);
    }

    /* ------------------------------------------------------
     *                PHARMACY LOGIN
     * ------------------------------------------------------ */
    public TokenResponse loginPharmacy(PharmacyLoginRequest request) {
        String email = request.getEmail();
        String uniqueId = request.getUniqueId();

        Pharmacy pharmacy = pharmacyRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Pharmacy not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(uniqueId, user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        UserDetails userDetails = loadUserByUsername(email);

        var roles = userDetails.getAuthorities().stream()
                .map(auth -> auth.getAuthority().replace("ROLE_", ""))
                .collect(Collectors.toList());

        String accessToken = jwtUtil.generateToken(userDetails.getUsername(), roles);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails.getUsername(), roles);

        AuthDetails authDetails = AuthDetails.builder()
                .userId(pharmacy.getId())
                .refreshToken(refreshToken)
                .refreshTokenExpiryDate(ZonedDateTime.now().plusDays(7))
                .lastLoginDate(ZonedDateTime.now())
                .createdDate(ZonedDateTime.now())
                .build();
        authDetailsRepository.save(authDetails);

        return new TokenResponse(accessToken, refreshToken);
    }

    /* ------------------------------------------------------
     *                REFRESH TOKEN
     * ------------------------------------------------------ */
    public TokenResponse refreshToken(String refreshToken) {
        AuthDetails authDetails = authDetailsRepository.findByRefreshToken(refreshToken)
                .orElseThrow(() -> new RuntimeException("Invalid refresh token"));

        if (authDetails.isRefreshTokenExpired()) {
            throw new RuntimeException("Refresh token expired");
        }

        User user = userRepository.findById(authDetails.getUserId())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        UserDetails userDetails = loadUserByUsername(user.getEmail());

        var roles = userDetails.getAuthorities().stream()
                .map(auth -> auth.getAuthority().replace("ROLE_", ""))
                .collect(Collectors.toList());

        String newAccessToken = jwtUtil.generateToken(userDetails.getUsername(), roles);
        String newRefreshToken = jwtUtil.generateRefreshToken(userDetails.getUsername(), roles);

        authDetails.setRefreshToken(newRefreshToken);
        authDetails.setRefreshTokenExpiryDate(ZonedDateTime.now().plusDays(7));
        authDetails.setLastLoginDate(ZonedDateTime.now());
        authDetailsRepository.save(authDetails);

        return new TokenResponse(newAccessToken, newRefreshToken);
    }

    /* ------------------------------------------------------
     *                SPRING SECURITY
     * ------------------------------------------------------ */
    @Cacheable(value = "users", key = "#username")
    public User getCachedUser(String username) {
        Optional<User> userOptional = userRepository.findByEmail(username);
        if (userOptional.isPresent()) {
            return userOptional.get();
        }

        // Check Pharmacy collection if not found in User collection
        Optional<Pharmacy> pharmacyOptional = pharmacyRepository.findByEmail(username);
        if (pharmacyOptional.isPresent()) {
            Pharmacy pharmacy = pharmacyOptional.get();
            return User.builder()
                    .id(pharmacy.getId())
                    .email(pharmacy.getEmail())
                    .name(pharmacy.getName())
                    .contact(pharmacy.getContact())
                    .password("") // Password not stored in Pharmacy, handled in User collection
                    .role(Role.PHARMACY)
                    .active(pharmacy.isActive())
                    .createdAt(pharmacy.getCreatedAt())
                    .updatedAt(pharmacy.getUpdatedAt())
                    .build();
        }

        throw new UsernameNotFoundException("User not found with email: " + username);
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = getCachedUser(username);

        if (!user.isActive()) {
            throw new RuntimeException("Account not activated");
        }

        // Fetch password from User collection for authentication
        Optional<User> authUser = userRepository.findByEmail(username);
        String password = authUser.map(User::getPassword).orElseThrow(() -> new RuntimeException("Authentication data not found"));

        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(password)
                .roles(user.getRole().name())
                .build();
    }

    @CacheEvict(value = "users", key = "#username")
    public void evictUserCache(String username) {
        // Clear cache after updates
    }
}