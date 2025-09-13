package com.hospital.management.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class ResourceNotFoundException extends RuntimeException {
    private static final Logger logger = LoggerFactory.getLogger(ResourceNotFoundException.class);

    public ResourceNotFoundException(String message) {
        super(message);
        logger.error("ResourceNotFoundException occurred: {}", message);
    }

    public ResourceNotFoundException(String message, Throwable cause) {
        super(message, cause);
        logger.error("ResourceNotFoundException occurred: {}, Cause: {}", message, cause.getMessage());
    }
}