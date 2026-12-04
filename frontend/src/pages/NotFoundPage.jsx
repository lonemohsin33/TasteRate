import { Box, Button, Paper, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
      <Paper variant="outlined" sx={{ textAlign: 'center', py: 7, px: 4, maxWidth: 440, width: '100%', borderRadius: 4 }}>
        <Typography variant="overline" sx={{ color: 'secondary.main', fontWeight: 700, letterSpacing: '0.12em' }}>
          Error 404
        </Typography>
        <Typography variant="h4" sx={{ mt: 0.5, mb: 1 }}>
          Page not found
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          The page you are looking for doesn't exist or may have been moved.
        </Typography>
        <Button variant="contained" size="large" component={RouterLink} to="/">
          Go home
        </Button>
      </Paper>
    </Box>
  );
}
