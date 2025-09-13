package com.hospital.management.repository;

import com.hospital.management.model.AuthDetails;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.ZonedDateTime;
import java.util.Optional;

public interface AuthDetailsRepository extends MongoRepository<AuthDetails, String> {
    Optional<AuthDetails> findByRefreshToken(String refreshToken);

    Optional<AuthDetails> findByUserId(String userId);

    void deleteByRefreshTokenExpiryDateBefore(ZonedDateTime expiryDate);
}