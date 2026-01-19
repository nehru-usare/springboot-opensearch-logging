import { useState } from 'react';
import LogViewer from './LogViewer';
import { Button, Container, Typography, Box, Card, CardContent, CircularProgress, Alert } from '@mui/material';
import Grid from '@mui/material/Grid'; // Grid version 1
import axios from 'axios';

function App() {
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const triggerLog = async (type) => {
    setLoading(true);
    setResponse(null);
    setError(null);
    try {
      const res = await axios.get(`/api/${type}`);
      // Extract Trace ID from headers if available (Backend must expose it)
      const traceId = res.headers['x-trace-id'];
      setResponse({ data: res.data, traceId });
    } catch (err) {
      const traceId = err.response?.headers['x-trace-id'];
      setError({ message: err.message, traceId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 5 }}>
      <Typography variant="h3" gutterBottom align="center">
        Log Generator
      </Typography>
      <Typography variant="subtitle1" gutterBottom align="center" color="text.secondary">
        Generate traffic to visualize in OpenSearch
      </Typography>

      <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center', gap: 2 }}>
        <Button variant="contained" color="success" size="large" onClick={() => triggerLog('success')}>
          Success Log
        </Button>
        <Button variant="contained" color="warning" size="large" onClick={() => triggerLog('slow')}>
          Slow Log
        </Button>
        <Button variant="contained" color="error" size="large" onClick={() => triggerLog('error')}>
          Error Log
        </Button>
      </Box>

      <Box sx={{ mt: 4 }}>
        {loading && <CircularProgress sx={{ display: 'block', margin: 'auto' }} />}

        {response && (
          <Card sx={{ bgcolor: '#e8f5e9' }}>
            <CardContent>
              <Typography variant="h6" color="success.main">Request Successful</Typography>
              <Typography><strong>Response:</strong> {response.data}</Typography>
              {response.traceId && <Typography><strong>Trace ID:</strong> {response.traceId}</Typography>}
            </CardContent>
          </Card>
        )}

        {error && (
          <Card sx={{ bgcolor: '#ffebee' }}>
            <CardContent>
              <Typography variant="h6" color="error">Request Failed</Typography>
              <Typography><strong>Error:</strong> {error.message}</Typography>
              {error.traceId && <Typography><strong>Trace ID:</strong> {error.traceId}</Typography>}
            </CardContent>
          </Card>
        )}
      </Box>


      <LogViewer />
    </Container >
  );
}

export default App;
