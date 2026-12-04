import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Box, Card, CardActionArea, CardActions, Chip, Divider, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import RestaurantImage from './RestaurantImage';

export default function RestaurantCard({ restaurant, actions }) {
  const r = restaurant;
  const visibleCuisines = r.cuisines.slice(0, 3);
  const extraCuisines = r.cuisines.length - visibleCuisines.length;

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition: 'transform 200ms cubic-bezier(0.2, 0, 0, 1), box-shadow 200ms ease, border-color 200ms ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          borderColor: 'rgba(24, 24, 27, 0.2)',
          boxShadow: '0 14px 32px -16px rgba(24, 24, 27, 0.16)',
        },
        '&:hover .card-media-img': {
          transform: 'scale(1.04)',
        },
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/restaurants/${r.id}`}
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          justifyContent: 'flex-start',
        }}
      >
        <Box sx={{ position: 'relative', overflow: 'hidden', aspectRatio: '16 / 10', width: '100%' }}>
          <RestaurantImage
            src={r.image_url}
            alt={r.title}
            className="card-media-img"
            sx={{
              width: '100%',
              height: '100%',
              transition: 'transform 360ms cubic-bezier(0.2, 0, 0, 1)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.4,
              px: 1.1,
              py: 0.45,
              borderRadius: 999,
              bgcolor: 'rgba(24, 24, 27, 0.78)',
              backdropFilter: 'blur(8px)',
              color: '#FFFFFF',
              fontSize: '0.78rem',
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {r.review_count > 0 ? (
              <>
                <StarRoundedIcon sx={{ fontSize: 15, color: '#FBBF24' }} />
                <span>{r.avg_rating.toFixed(1)}</span>
                <Box component="span" sx={{ opacity: 0.72, fontWeight: 500 }}>
                  ({r.review_count})
                </Box>
              </>
            ) : (
              <Box component="span" sx={{ fontWeight: 600, letterSpacing: '0.01em' }}>
                New
              </Box>
            )}
          </Box>
        </Box>

        <Box sx={{ p: 2.25, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
          <Typography
            variant="h6"
            noWrap
            title={r.title}
            sx={{ fontSize: '1.05rem', fontWeight: 700, mb: 0.5 }}
          >
            {r.title}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary', mb: 1.25, gap: 0.5 }}>
            <PlaceOutlinedIcon sx={{ fontSize: 15, flexShrink: 0 }} />
            <Typography variant="body2" noWrap title={r.location} sx={{ fontSize: '0.82rem' }}>
              {r.location}
            </Typography>
          </Box>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              fontSize: '0.85rem',
              lineHeight: 1.5,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              mb: 1.75,
            }}
          >
            {r.description}
          </Typography>

          <Stack direction="row" spacing={0.75} sx={{ mt: 'auto', flexWrap: 'wrap', rowGap: 0.75 }}>
            {visibleCuisines.map((c) => (
              <Chip
                key={c.id}
                label={c.name}
                size="small"
                sx={{
                  height: 24,
                  fontSize: '0.73rem',
                  bgcolor: '#F4F4F5',
                  color: 'text.primary',
                }}
              />
            ))}
            {extraCuisines > 0 && (
              <Chip
                label={`+${extraCuisines}`}
                size="small"
                sx={{
                  height: 24,
                  fontSize: '0.73rem',
                  bgcolor: 'transparent',
                  border: '1px solid',
                  borderColor: 'divider',
                  color: 'text.secondary',
                }}
              />
            )}
          </Stack>
        </Box>
      </CardActionArea>

      {actions && (
        <>
          <Divider />
          <CardActions sx={{ px: 2, py: 1.25, justifyContent: 'space-between', bgcolor: '#FCFCFB' }}>
            {actions}
          </CardActions>
        </>
      )}
    </Card>
  );
}
