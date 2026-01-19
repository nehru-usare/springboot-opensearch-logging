import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
    Typography, Box, Chip, TextField, MenuItem, Select, FormControl, InputLabel,
    Stack, IconButton, Tooltip, Switch, FormControlLabel
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import CircleIcon from '@mui/icons-material/Circle';
import { keyframes } from '@mui/system';

const pulse = keyframes`
  0% { opacity: 1; }
  50% { opacity: 0.3; }
  100% { opacity: 1; }
`;

const flash = keyframes`
  0% { background-color: rgba(255, 255, 0, 0.4); }
  100% { background-color: transparent; }
`;

const LogViewer = () => {
    const [logs, setLogs] = useState([]);
    const [lastUpdated, setLastUpdated] = useState(new Date());
    const [searchTerm, setSearchTerm] = useState('');
    const [levelFilter, setLevelFilter] = useState('ALL');
    const [isLive, setIsLive] = useState(true);
    const [loading, setLoading] = useState(false);

    // Track latest timestamp for incremental fetching
    const lastTimestampRef = useRef('');

    const fetchLogs = async (isIncremental = false) => {
        if (loading) return;
        setLoading(true);
        try {
            const params = {
                query: searchTerm || undefined,
                level: levelFilter !== 'ALL' ? levelFilter : undefined,
                since: isIncremental ? lastTimestampRef.current : undefined
            };

            const res = await axios.get('/api/logs', { params });
            const newLogs = res.data;

            if (newLogs.length > 0) {
                // Update the ref to the latest timestamp (logs come sorted desc, so index 0 is newest)
                lastTimestampRef.current = newLogs[0]['@timestamp'];

                setLogs(prev => {
                    if (isIncremental) {
                        // Merge and keep top 100
                        const merged = [...newLogs, ...prev];
                        return merged.slice(0, 100);
                    } else {
                        return newLogs;
                    }
                });
            }
            setLastUpdated(new Date());
        } catch (error) {
            console.error("Failed to fetch logs", error);
        } finally {
            setLoading(false);
        }
    };

    // Reset and full reload when filters change
    useEffect(() => {
        lastTimestampRef.current = '';
        fetchLogs(false);
    }, [searchTerm, levelFilter]);

    // Polling effect
    useEffect(() => {
        let interval;
        if (isLive) {
            interval = setInterval(() => fetchLogs(true), 3000);
        }
        return () => clearInterval(interval);
    }, [isLive, searchTerm, levelFilter]);

    const getLevelColor = (level) => {
        switch (level?.toUpperCase()) {
            case 'ERROR': return 'error';
            case 'WARN': return 'warning';
            case 'INFO': return 'info';
            default: return 'default';
        }
    };

    return (
        <Box sx={{ marginTop: 6, marginBottom: 10 }}>
            <Paper elevation={3} sx={{ padding: 2, marginBottom: 2, borderTop: '4px solid #1976d2' }}>
                <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                    <Box>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="h6">Live Log Stream</Typography>
                            {isLive && (
                                <CircleIcon sx={{
                                    fontSize: 12,
                                    color: '#4caf50',
                                    animation: `${pulse} 2s infinite`
                                }} />
                            )}
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                            {logs.length} records in view • Last check: {lastUpdated.toLocaleTimeString()}
                        </Typography>
                    </Box>

                    <Stack direction="row" spacing={3} alignItems="center">
                        <FormControlLabel
                            control={<Switch checked={isLive} onChange={(e) => setIsLive(e.target.checked)} color="primary" />}
                            label="Live"
                        />

                        <FormControl size="small" sx={{ minWidth: 120 }}>
                            <InputLabel>Level</InputLabel>
                            <Select
                                value={levelFilter}
                                label="Level"
                                onChange={(e) => setLevelFilter(e.target.value)}
                            >
                                <MenuItem value="ALL">ALL LEVELS</MenuItem>
                                <MenuItem value="INFO">INFO</MenuItem>
                                <MenuItem value="WARN">WARN</MenuItem>
                                <MenuItem value="ERROR">ERROR</MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            size="small"
                            label="Search"
                            variant="outlined"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            sx={{ width: 200 }}
                        />

                        <Tooltip title="Refresh">
                            <IconButton onClick={() => fetchLogs(false)} color="primary">
                                <RefreshIcon />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Stack>
            </Paper>

            <TableContainer component={Paper} elevation={1} sx={{ maxHeight: 600 }}>
                <Table stickyHeader size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold', width: '180px', bgcolor: '#f8f9fa' }}>Timestamp</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', width: '100px', bgcolor: '#f8f9fa' }}>Level</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', bgcolor: '#f8f9fa' }}>Message</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', width: '150px', bgcolor: '#f8f9fa' }}>Trace ID</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {logs.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                                    <Typography color="text.secondary">Waiting for new logs...</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            logs.map((log) => (
                                <TableRow
                                    key={log.timestamp + log.traceId + log.message}
                                    hover
                                    sx={{
                                        '& td': { borderBottom: '1px solid #eee' },
                                        animation: log['@timestamp'] === lastTimestampRef.current ? `${flash} 2s ease-out` : 'none'
                                    }}
                                >
                                    <TableCell sx={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#666' }}>
                                        {log['@timestamp'].replace('T', ' ').split('.')[0]}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={log.level}
                                            color={getLevelColor(log.level)}
                                            size="small"
                                            sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem', color: '#333' }}>
                                        {log.message}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: '0.7rem', color: '#999', fontFamily: 'monospace' }}>
                                        {log.traceId}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default LogViewer;
