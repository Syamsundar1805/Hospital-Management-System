package com.hospital.management.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class DuplicateResourceException extends RuntimeException {
    private static final Logger logger = LoggerFactory.getLogger(DuplicateResourceException.class);

    public DuplicateResourceException(String message) {
        super(message);
        logger.error("DuplicateResourceException occurred: {}", message);
    }

    public DuplicateResourceException(String message, Throwable cause) {
        super(message, cause);
        logger.error("DuplicateResourceException occurred: {}, Cause: {}", message, cause.getMessage());
    }
}