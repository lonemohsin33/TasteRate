import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { Box, Button, Chip, Divider, Grid, Paper, Rating, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router-dom';

const REVIEWER_PERKS = [
  'Ranked automatically from highest to lowest average rating',
  'Filter effortlessly across 18+ curated cuisines',
  'Seamless infinite scroll with dedicated restaurant detail pages',
  'Write, edit, or remove your review anytime',
];

const OWNER_PERKS = [
  'Dedicated Owner Studio to manage only your restaurants',
  'Upload preview photography with drag-and-drop ease',
  'Tag up to 5 cuisines per venue with clear location & bio',
  'Real-time community rating and review aggregation',
];

const STEPS = [
  {
    num: '01',
    title: 'Choose your role',
    desc: 'Create an account in seconds as either a food reviewer or a restaurant owner.',
  },
  {
    num: '02',
    title: 'Browse & filter',
    desc: 'Explore best-rated restaurants first and narrow down by your favorite cuisines.',
  },
  {
    num: '03',
    title: 'Review or manage',
    desc: 'Leave thoughtful star ratings as a diner, or publish and curate your venues as an owner.',
  },
];

function HeroPreview() {
  return (
    <Box sx={{ position: 'relative', py: { xs: 1, md: 2 } }}>
      <Box
        sx={{
          position: 'absolute',
          inset: -24,
          background: 'radial-gradient(circle at 60% 40%, rgba(217, 78, 31, 0.12), transparent 65%)',
          pointerEvents: 'none',
        }}
      />

      <Paper
        variant="outlined"
        sx={{
          position: 'relative',
          borderRadius: 4,
          overflow: 'hidden',
          boxShadow: '0 24px 60px -28px rgba(24, 24, 27, 0.2)',
          bgcolor: 'background.paper',
        }}
      >
        <Box
          sx={{
            height: 190,
            position: 'relative',
            background: 'linear-gradient(135deg, #27272A 0%, #3F3F46 48%, #9A3412 100%)',
            display: 'flex',
            alignItems: 'flex-end',
            p: 2.5,
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              opacity: 0.16,
              backgroundImage: 'radial-gradient(#FFFFFF 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: 14,
              right: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              px: 1.25,
              py: 0.5,
              borderRadius: 999,
              bgcolor: 'rgba(24, 24, 27, 0.78)',
              backdropFilter: 'blur(8px)',
              color: '#FFFFFF',
              fontSize: '0.8rem',
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <StarRoundedIcon sx={{ fontSize: 16, color: '#FBBF24' }} />
            <span>4.9</span>
            <Box component="span" sx={{ opacity: 0.72, fontWeight: 500 }}>(128)</Box>
          </Box>

          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ position: 'relative', color: '#FFFFFF' }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2.5,
                bgcolor: 'rgba(255,255,255,0.14)',
                backdropFilter: 'blur(8px)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <RestaurantOutlinedIcon sx={{ fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="caption" sx={{ opacity: 0.78, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Top Ranked · #1
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                Olive &amp; Vine Bistro
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Box sx={{ p: 2.5 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 1.25 }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
              <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2" fontWeight={500}>Downtown, Portland</Typography>
            </Box>
            <Rating
              value={4.9}
              precision={0.1}
              readOnly
              size="small"
              icon={<StarRoundedIcon fontSize="inherit" />}
              emptyIcon={<StarRoundedIcon fontSize="inherit" />}
            />
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.55 }}>
            Seasonal wood-fired Mediterranean plates, handmade pasta, and a warm neighborhood dining room.
          </Typography>

          <Stack direction="row" spacing={0.75} flexWrap="wrap" rowGap={0.75}>
            <Chip size="small" label="Mediterranean" sx={{ bgcolor: '#F4F4F5', fontWeight: 600, fontSize: '0.73rem' }} />
            <Chip size="small" label="Italian" sx={{ bgcolor: '#F4F4F5', fontWeight: 600, fontSize: '0.73rem' }} />
            <Chip size="small" label="Seafood" sx={{ bgcolor: '#F4F4F5', fontWeight: 600, fontSize: '0.73rem' }} />
          </Stack>
        </Box>
      </Paper>

      <Paper
        variant="outlined"
        sx={{
          mt: 2,
          ml: { sm: 4 },
          p: 2,
          borderRadius: 3.5,
          boxShadow: '0 14px 36px -18px rgba(24, 24, 27, 0.16)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              bgcolor: alpha('#D94E1F', 0.12),
              color: 'secondary.dark',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
              fontSize: '0.85rem',
              flexShrink: 0,
            }}
          >
            M
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={700} noWrap>
              “Best meal I&apos;ve had this month.”
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Verified reviewer · 5.0 rating
            </Typography>
          </Box>
        </Stack>
        <Chip
          size="small"
          icon={<TuneOutlinedIcon sx={{ fontSize: 14 }} />}
          label="Best rated"
          sx={{ bgcolor: 'rgba(24, 24, 27, 0.06)', fontWeight: 600, fontSize: '0.73rem', flexShrink: 0 }}
        />
      </Paper>
    </Box>
  );
}

export default function LandingPage() {
  return (
    <Box sx={{ pb: 4 }}>
      {/* Hero Section */}
      <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center" sx={{ pt: { xs: 1, md: 3 }, pb: { xs: 6, md: 9 } }}>
        <Grid item xs={12} md={6}>
          <Chip
            size="small"
            icon={<AutoAwesomeOutlinedIcon sx={{ fontSize: 15, color: 'secondary.main' }} />}
            label="Curated dining, ranked transparently"
            sx={{
              mb: 2.5,
              px: 0.75,
              height: 30,
              bgcolor: alpha('#D94E1F', 0.08),
              color: 'secondary.dark',
              fontWeight: 600,
              fontSize: '0.78rem',
              border: '1px solid',
              borderColor: alpha('#D94E1F', 0.18),
            }}
          />

          <Typography
            variant="h3"
            sx={{
              fontSize: { xs: '2.15rem', sm: '2.85rem', md: '3.25rem' },
              lineHeight: 1.08,
              letterSpacing: '-0.035em',
              mb: 2.25,
            }}
          >
            Discover great restaurants, rated by real diners.
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ fontSize: { xs: '1rem', sm: '1.1rem' }, lineHeight: 1.65, mb: 3.5, maxWidth: 520 }}
          >
            TasteRate brings diners and local restaurant owners together in one clean space. Browse top-rated spots by
            cuisine or showcase your own venue.
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 18 }} />}
              component={RouterLink}
              to="/register"
              sx={{ px: 3, py: 1.35 }}
            >
              Get started free
            </Button>
            <Button
              variant="outlined"
              size="large"
              component={RouterLink}
              to="/login"
              sx={{ px: 3, py: 1.35, bgcolor: 'background.paper' }}
            >
              Sign in
            </Button>
          </Stack>
        </Grid>

        <Grid item xs={12} md={6}>
          <HeroPreview />
        </Grid>
      </Grid>

      <Divider sx={{ mb: { xs: 6, md: 8 } }} />

      {/* Dual Role Section */}
      <Box sx={{ mb: { xs: 6, md: 8 } }}>
        <Box sx={{ textAlign: { sm: 'center' }, maxWidth: 560, mx: 'auto', mb: 4.5 }}>
          <Typography variant="overline" sx={{ color: 'secondary.main', fontWeight: 700, letterSpacing: '0.1em' }}>
            Built for both sides of the table
          </Typography>
          <Typography variant="h4" sx={{ mt: 0.5, mb: 1 }}>
            One platform, two focused experiences
          </Typography>
          <Typography color="text.secondary">
            Pick your role when signing up—your workspace adapts automatically.
          </Typography>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 }, height: '100%', borderRadius: 4 }}>
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2.5,
                    bgcolor: alpha('#D94E1F', 0.1),
                    color: 'secondary.main',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <ExploreOutlinedIcon />
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={800}>For Reviewers</Typography>
                  <Typography variant="caption" color="text.secondary">Find &amp; rate memorable dining</Typography>
                </Box>
              </Stack>

              <Stack spacing={1.5} sx={{ mt: 2.5 }}>
                {REVIEWER_PERKS.map((item) => (
                  <Stack key={item} direction="row" spacing={1.25} alignItems="flex-start">
                    <CheckCircleOutlineIcon sx={{ fontSize: 19, color: 'secondary.main', mt: 0.2, flexShrink: 0 }} />
                    <Typography variant="body2" color="text.primary" sx={{ lineHeight: 1.55 }}>
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 }, height: '100%', borderRadius: 4 }}>
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2.5,
                    bgcolor: alpha('#18181B', 0.07),
                    color: 'primary.main',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <StorefrontOutlinedIcon />
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={800}>For Restaurant Owners</Typography>
                  <Typography variant="caption" color="text.secondary">Present &amp; manage your listings</Typography>
                </Box>
              </Stack>

              <Stack spacing={1.5} sx={{ mt: 2.5 }}>
                {OWNER_PERKS.map((item) => (
                  <Stack key={item} direction="row" spacing={1.25} alignItems="flex-start">
                    <CheckCircleOutlineIcon sx={{ fontSize: 19, color: 'primary.main', mt: 0.2, flexShrink: 0 }} />
                    <Typography variant="body2" color="text.primary" sx={{ lineHeight: 1.55 }}>
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* How It Works */}
      <Box sx={{ mb: { xs: 6, md: 8 } }}>
        <Grid container spacing={2.5}>
          {STEPS.map((step) => (
            <Grid item xs={12} md={4} key={step.num}>
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  height: '100%',
                  borderRadius: 3.5,
                  bgcolor: 'rgba(255, 255, 255, 0.72)',
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 800,
                    color: 'secondary.main',
                    letterSpacing: '0.08em',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  STEP {step.num}
                </Typography>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 0.75, mb: 0.75 }}>
                  {step.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {step.desc}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Bottom CTA */}
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 3.5, sm: 5 },
          borderRadius: 4,
          textAlign: 'center',
          background: 'linear-gradient(180deg, #FFFFFF 0%, #F6F3EE 100%)',
        }}
      >
        <Typography variant="h4" sx={{ mb: 1 }}>
          Ready to explore or list your restaurant?
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 480, mx: 'auto' }}>
          Join TasteRate in under a minute—no clutter, just honest reviews and well-crafted listings.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
          <Button variant="contained" size="large" component={RouterLink} to="/register">
            Create an account
          </Button>
          <Button variant="outlined" size="large" component={RouterLink} to="/login" sx={{ bgcolor: 'background.paper' }}>
            Sign in to existing account
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
