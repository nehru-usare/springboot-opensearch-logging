package com.example.logging.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.Map;

@Data
public class LogEntry {
    @JsonProperty("@timestamp")
    private String timestamp;

    private String level;
    private String message;
    private String traceId;
    private String spanId;
    private String logger_name;
    private String thread_name;

    // Catch-all for other fields
    private Map<String, Object> additionalFields;
}
