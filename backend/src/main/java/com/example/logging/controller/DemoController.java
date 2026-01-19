package com.example.logging.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Random;

@RestController
@RequestMapping("/api")
public class DemoController {

    private static final Logger logger = LoggerFactory.getLogger(DemoController.class);

    @GetMapping("/success")
    public ResponseEntity<String> success() {
        logger.info("Processing success request");
        // Simulate business logic
        int userId = new Random().nextInt(1000);
        logger.info("Retrieved user profile", "userId", userId); // Basic message, but JSON layout handles context if
                                                                 // using structured args, here standard slf4j

        // If we want structured arguments with standard SLF4J, we often need the
        // specialized markers or KV pairs from Logstash logback.
        // For standard setup without extra dependency complexity in code, we just log
        // strings or MDC.
        // But let's simulate a key-value log:
        logger.info("User details found. UserId: {}", userId);

        return ResponseEntity.ok("Success: " + userId);
    }

    @GetMapping("/error")
    public ResponseEntity<String> error() {
        logger.info("Received request to trigger error");
        try {
            simulateError();
        } catch (RuntimeException e) {
            logger.error("An intentional error occurred processing the request", e);
            return ResponseEntity.internalServerError().body("Error triggered");
        }
        return ResponseEntity.ok("Did not error?");
    }

    @GetMapping("/slow")
    public ResponseEntity<String> slow() throws InterruptedException {
        logger.info("Received slow request");
        long startTime = System.currentTimeMillis();

        Thread.sleep(new Random().nextInt(2000) + 500); // Sleep 500ms - 2.5s

        long duration = System.currentTimeMillis() - startTime;
        if (duration > 1000) {
            logger.warn("Request took longer than expected. Duration: {}ms", duration);
        } else {
            logger.info("Request finished. Duration: {}ms", duration);
        }

        return ResponseEntity.ok("Slow response finished in " + duration + "ms");
    }

    private void simulateError() {
        throw new RuntimeException("DB Connection Failed (Simulated)");
    }
}
