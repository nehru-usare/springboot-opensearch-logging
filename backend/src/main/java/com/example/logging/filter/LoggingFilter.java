package com.example.logging.filter;

import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;

@Component
public class LoggingFilter extends OncePerRequestFilter {

    private static final String TRACE_ID = "traceId";
    private static final String SPAN_ID = "spanId";
    private static final String SERVICE_NAME = "serviceName";

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        try {
            // 1. Generate or Extract Trace ID
            String traceId = request.getHeader("X-Trace-Id");
            if (traceId == null || traceId.isEmpty()) {
                traceId = UUID.randomUUID().toString();
            }

            // 2. Generate Span ID (unique for this hop)
            String spanId = UUID.randomUUID().toString();

            // 3. Put into MDC
            MDC.put(TRACE_ID, traceId);
            MDC.put(SPAN_ID, spanId);
            MDC.put(SERVICE_NAME, "backend-service"); // Hardcoded for this demo

            // 4. Add to Response Headers (so client sees it)
            response.setHeader("X-Trace-Id", traceId);

            // 5. Proceed
            filterChain.doFilter(request, response);

        } finally {
            // 6. Clean up MDC (Crucial for thread pools!)
            MDC.clear();
        }
    }
}
