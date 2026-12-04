import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import { Alert, Box, Button, CircularProgress, Paper, Typography } from '@mui/material';

/** Footer for infinite lists: sentinel, spinner, error with retry, empty/end states. */
export default function ListStatus({ list, emptyText, emptyAction, endText = "You've reached the end.", hideInitialLoader = false }) {
  const { items, loading, error, hasMore, loadMore, sentinelRef, showSentinel } = list;
  const isInitialLoading = loading && items.length === 0;

  return (
    <Box sx={{ py: 4, textAlign: 'center' }}>
      {showSentinel && <div ref={sentinelRef} style={{ height: 1 }} />}

      {loading && !(hideInitialLoader && isInitialLoading) && (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.5, color: 'text.secondary', py: 1 }}>
          <CircularProgress size={20} thickness={4.5} color="inherit" />
          <Typography variant="body2" fontWeight={500}>Loading more…</Typography>
        </Box>
      )}

      {error && (
        <Alert
          severity="error"
          sx={{ maxWidth: 480, mx: 'auto', textAlign: 'left', alignItems: 'center' }}
          action={
            <Button color="inherit" size="small" startIcon={<RefreshOutlinedIcon />} onClick={loadMore}>
              Retry
            </Button>
          }
        >
          {error.message}
        </Alert>
      )}

      {!loading && !error && !hasMore && items.length === 0 && (
        <Paper
          variant="outlined"
          sx={{
            py: 6,
            px: 3,
            maxWidth: 480,
            mx: 'auto',
            borderRadius: 4,
            borderStyle: 'dashed',
            bgcolor: 'rgba(255, 255, 255, 0.7)',
          }}
        >
          <Typography color="text.secondary" sx={{ mb: emptyAction ? 2.5 : 0 }}>
            {emptyText}
          </Typography>
          {emptyAction}
        </Paper>
      )}

      {!loading && !error && !hasMore && items.length > 0 && endText && (
        <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: '0.02em' }}>
          {endText}
        </Typography>
      )}
    </Box>
  );
}
