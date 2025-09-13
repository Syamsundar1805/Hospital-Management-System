package com.hospital.management.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class UnauthorizedException extends RuntimeException {
    private static final Logger logger = LoggerFactory.getLogger(UnauthorizedException.class);

    public UnauthorizedException(String message) {
        super(message);
        logger.error("UnauthorizedException occurred: {}", message);
    }

    public UnauthorizedException(String message, Throwable cause) {
        super(message, cause);
        logger.error("UnauthorizedException occurred: {}, Cause: {}", message, cause.getMessage());
    }
}