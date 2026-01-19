package com.example.logging.controller;

import com.example.logging.dto.LogEntry;
import com.example.logging.service.LogSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class LogSearchController {

    private final LogSearchService logSearchService;

    @GetMapping
    public List<LogEntry> getRecentLogs(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String since) {
        return logSearchService.fetchRecentLogs(query, level, since);
    }
}
