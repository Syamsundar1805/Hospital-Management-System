package com.hospital.management.repository;

import com.hospital.management.model.Role;
import com.hospital.management.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    Optional<User> findByContact(String contact);

    Page<User> findByRole(Role role, Pageable pageable); // This is already correct
    Page<User> findByRoleIn(List<Role> roles, Pageable pageable); // This is fine
    Page<User> findByActive(boolean active, Pageable pageable);
    List<User> findAllByRole(Role role);
}