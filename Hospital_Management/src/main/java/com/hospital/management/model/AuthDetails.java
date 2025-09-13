package com.hospital.management.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.ZonedDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "auth_details")
public class AuthDetails {
    @Id
    private String id;

    @NotBlank(message = "User ID is required")
    @Indexed
    private String userId;

    @NotBlank(message = "Refresh token is required")
    @Indexed
    private String refreshToken;

    @NotNull(message = "Refresh token expiry date is required")
    private ZonedDateTime refreshTokenExpiryDate;

    private ZonedDateTime lastLoginDate;

    @Builder.Default
    private ZonedDateTime createdDate = ZonedDateTime.now();

    public boolean isRefreshTokenExpired() {
        return refreshTokenExpiryDate.isBefore(ZonedDateTime.now());
    }
}
