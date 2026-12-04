import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Box, Rating, Typography } from '@mui/material';

export default function RatingSummary({ avg, count, size = 'small' }) {
  if (!count) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
        No reviews yet
      </Typography>
    );
  }
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
      <Rating
        value={avg}
        precision={0.1}
        readOnly
        size={size}
        icon={<StarRoundedIcon fontSize="inherit" />}
        emptyIcon={<StarRoundedIcon fontSize="inherit" />}
      />
      <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {avg.toFixed(1)}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
        ({count} {count === 1 ? 'review' : 'reviews'})
      </Typography>
    </Box>
  );
}
