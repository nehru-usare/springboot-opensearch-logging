package com.example.logging.service;

import com.example.logging.dto.LogEntry;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.beans.factory.annotation.Value;

import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class LogSearchService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${opensearch.url:http://opensearch-node:9200}")
    private String openSearchUrl;

    public List<LogEntry> fetchRecentLogs(String queryStr, String level, String since) {
        String queryUrl = openSearchUrl + "/logs-springboot-*/_search";

        try {
            var rootNode = objectMapper.createObjectNode();
            rootNode.put("size", 100); // Max batch size

            var sortList = rootNode.putArray("sort");
            sortList.addObject().put("@timestamp", "desc");

            var queryNode = rootNode.putObject("query");
            var boolNode = queryNode.putObject("bool");
            var mustList = boolNode.putArray("must");
            var filterList = boolNode.putArray("filter");

            // 1. Text Search (if provided)
            if (queryStr != null && !queryStr.isBlank()) {
                var matchNode = mustList.addObject();
                matchNode.putObject("match").put("message", queryStr);
            } else {
                mustList.addObject().putObject("match_all");
            }

            // 2. Level Filter (if provided and not ALL)
            if (level != null && !level.isBlank() && !"ALL".equalsIgnoreCase(level)) {
                var termNode = filterList.addObject();
                termNode.putObject("term").put("level.keyword", level.toUpperCase());
            }

            // 3. Incremental Fetch (Since)
            if (since != null && !since.isBlank()) {
                var rangeNode = filterList.addObject();
                rangeNode.putObject("range").putObject("@timestamp").put("gt", since);
            }

            String dslQuery = objectMapper.writeValueAsString(rootNode);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<String> request = new HttpEntity<>(dslQuery, headers);

            String response = restTemplate.postForObject(queryUrl, request, String.class);
            JsonNode responseRoot = objectMapper.readTree(response);
            JsonNode hits = responseRoot.path("hits").path("hits");

            List<LogEntry> logs = new ArrayList<>();
            if (hits.isArray()) {
                for (JsonNode hit : hits) {
                    JsonNode source = hit.path("_source");
                    LogEntry entry = new LogEntry();
                    entry.setTimestamp(source.path("@timestamp").asText(""));
                    entry.setLevel(source.path("level").asText("UNKNOWN"));
                    entry.setMessage(source.path("message").asText(""));
                    entry.setTraceId(source.path("traceId").asText(""));
                    entry.setSpanId(source.path("spanId").asText(""));
                    entry.setLogger_name(source.path("logger_name").asText(""));
                    logs.add(entry);
                }
            }
            return logs;

        } catch (Exception e) {
            log.error("Failed to fetch logs: {}", e.getMessage());
            return new ArrayList<>();
        }
    }
}
