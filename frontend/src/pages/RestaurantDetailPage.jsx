import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import {
  Alert, Avatar, Box, Button, Chip, Divider, Grid, Paper, Rating, Skeleton, Stack, TextField, Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import ConfirmDialog from '../components/ConfirmDialog';
import ListStatus from '../components/ListStatus';
import RatingSummary from '../components/RatingSummary';
import { FullPageSpinner } from '../components/RequireAuth';
import RestaurantImage from '../components/RestaurantImage';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotifyContext';
import useInfiniteList from '../hooks/useInfiniteList';

const fmtDate = (iso) => new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
const RATING_LABELS = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very good', 5: 'Exceptional' };

function ReviewForm({ restaurantId, myReview, onChanged }) {
  const notify = useNotify();
  const [editing, setEditing] = useState(!myReview);
  const [rating, setRating] = useState(myReview?.rating || 0);
  const [hover, setHover] = useState(-1);
  const [comment, setComment] = useState(myReview?.comment || '');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    setEditing(!myReview);
    setRating(myReview?.rating || 0);
    setComment(myReview?.comment || '');
    setErrors({});
  }, [myReview]);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!rating) errs.rating = 'Please choose a rating.';
    if (comment.length > 1000) errs.comment = 'Comment must be at most 1000 characters.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const body = { rating, comment: comment.trim() };
      const res = myReview ? await api.updateReview(myReview.id, body) : await api.createReview(restaurantId, body);
      notify(myReview ? 'Review updated.' : 'Thanks for your review!');
      onChanged(res.review, res.restaurant);
    } catch (err) {
      setErrors({ ...err.fields, form: err.message });
      if (err.status === 409 || err.status === 404) onChanged(undefined);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      const res = await api.deleteReview(myReview.id);
      notify('Review deleted.');
      setConfirmOpen(false);
      onChanged(null, res.restaurant);
    } catch (err) {
      notify(err.message, 'error');
      setConfirmOpen(false);
      if (err.status === 404) onChanged(undefined);
    } finally {
      setBusy(false);
    }
  };

  if (myReview && !editing) {
    return (
      <Paper
        variant="outlined"
        sx={{
          p: 2.5,
          mb: 3.5,
          borderRadius: 3.5,
          borderColor: alpha('#D94E1F', 0.28),
          bgcolor: alpha('#D94E1F', 0.03),
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 1 }}>
          <Typography variant="subtitle2" color="secondary.dark" fontWeight={700}>
            Your review
          </Typography>
          <Stack direction="row" spacing={0.5}>
            <Button size="small" startIcon={<EditOutlinedIcon sx={{ fontSize: 16 }} />} onClick={() => setEditing(true)}>
              Edit
            </Button>
            <Button
              size="small"
              color="error"
              startIcon={<DeleteOutlineIcon sx={{ fontSize: 16 }} />}
              onClick={() => setConfirmOpen(true)}
            >
              Delete
            </Button>
          </Stack>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Rating
            value={myReview.rating}
            readOnly
            size="small"
            icon={<StarRoundedIcon fontSize="inherit" />}
            emptyIcon={<StarRoundedIcon fontSize="inherit" />}
          />
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            {RATING_LABELS[myReview.rating]}
          </Typography>
        </Stack>
        {myReview.comment && (
          <Typography sx={{ mt: 1.25, whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.6 }}>
            {myReview.comment}
          </Typography>
        )}
        <ConfirmDialog
          open={confirmOpen}
          busy={busy}
          title="Delete your review?"
          message="This cannot be undone."
          onConfirm={remove}
          onClose={() => setConfirmOpen(false)}
        />
      </Paper>
    );
  }

  const activeRating = hover !== -1 ? hover : rating;

  return (
    <Paper variant="outlined" component="form" noValidate onSubmit={submit} sx={{ p: { xs: 2.5, sm: 3 }, mb: 3.5, borderRadius: 3.5 }}>
      <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.5 }}>
        {myReview ? 'Edit your review' : 'Share your experience'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Rate this restaurant and leave an optional note for other diners.
      </Typography>

      {errors.form && <Alert severity="error" sx={{ mb: 2 }}>{errors.form}</Alert>}

      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 0.5 }}>
        <Rating
          value={rating}
          onChange={(_, v) => setRating(v || 0)}
          onChangeActive={(_, newHover) => setHover(newHover)}
          size="large"
          icon={<StarRoundedIcon fontSize="inherit" />}
          emptyIcon={<StarRoundedIcon fontSize="inherit" />}
        />
        {activeRating > 0 && (
          <Chip
            size="small"
            label={RATING_LABELS[activeRating]}
            sx={{ bgcolor: 'rgba(245, 158, 11, 0.14)', color: '#92400E', fontWeight: 600 }}
          />
        )}
      </Stack>
      {errors.rating && (
        <Typography color="error" variant="caption" display="block" sx={{ mb: 1 }}>
          {errors.rating}
        </Typography>
      )}

      <TextField
        label="Comment (optional)"
        placeholder="What stood out about the food, atmosphere, or service?"
        multiline
        minRows={3}
        fullWidth
        margin="normal"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        error={!!errors.comment}
        helperText={errors.comment || `${comment.length}/1000`}
        inputProps={{ maxLength: 1000 }}
      />
      <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
        <Button type="submit" variant="contained" disabled={busy}>
          {busy ? 'Saving…' : myReview ? 'Save changes' : 'Submit review'}
        </Button>
        {myReview && (
          <Button variant="outlined" onClick={() => setEditing(false)} disabled={busy}>
            Cancel
          </Button>
        )}
      </Stack>
    </Paper>
  );
}

function ReviewList({ restaurantId, version }) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchPage = useCallback((offset, signal) => api.reviews(restaurantId, { offset }, signal), [restaurantId, version]);
  const list = useInfiniteList(fetchPage);
  const isInitialLoading = list.loading && list.items.length === 0;

  if (isInitialLoading) {
    return (
      <Stack spacing={2}>
        {[0, 1, 2].map((i) => (
          <Paper key={i} variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
            <Stack direction="row" spacing={2}>
              <Skeleton variant="circular" width={38} height={38} />
              <Box sx={{ flexGrow: 1 }}>
                <Skeleton width={140} height={22} />
                <Skeleton width={180} height={18} sx={{ mb: 1 }} />
                <Skeleton width="85%" height={20} />
              </Box>
            </Stack>
          </Paper>
        ))}
      </Stack>
    );
  }

  return (
    <>
      <Stack spacing={2}>
        {list.items.map((rv) => (
          <Paper key={rv.id} variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', gap: 1.75, alignItems: 'flex-start' }}>
              <Avatar
                sx={{
                  width: 38,
                  height: 38,
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  bgcolor: 'rgba(24, 24, 27, 0.08)',
                  color: 'text.primary',
                }}
              >
                {rv.author.name.charAt(0).toUpperCase()}
              </Avatar>
              <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={0.5}>
                  <Typography fontWeight={700} variant="body2">
                    {rv.author.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {fmtDate(rv.created_at)}
                  </Typography>
                </Stack>
                <Rating
                  value={rv.rating}
                  readOnly
                  size="small"
                  sx={{ mt: 0.4 }}
                  icon={<StarRoundedIcon fontSize="inherit" />}
                  emptyIcon={<StarRoundedIcon fontSize="inherit" />}
                />
                {rv.comment && (
                  <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.6 }}>
                    {rv.comment}
                  </Typography>
                )}
              </Box>
            </Box>
          </Paper>
        ))}
      </Stack>
      <ListStatus list={list} hideInitialLoader emptyText="No reviews yet. Be the first to share your thoughts." endText="" />
    </>
  );
}

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const notify = useNotify();
  const [restaurant, setRestaurant] = useState(null);
  const [error, setError] = useState(null);
  const [reviewsVersion, setReviewsVersion] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const ctl = new AbortController();
    setError(null);
    api.restaurant(id, ctl.signal)
      .then((d) => setRestaurant(d.restaurant))
      .catch((err) => err.name !== 'AbortError' && setError(err));
    return () => ctl.abort();
  }, [id, reloadKey]);

  const onReviewChanged = (review, summary) => {
    if (review === undefined) {
      setReloadKey((k) => k + 1);
    } else {
      setRestaurant((r) => ({ ...r, my_review: review, avg_rating: summary.avg_rating, review_count: summary.review_count }));
    }
    setReviewsVersion((v) => v + 1);
  };

  const deleteRestaurant = async () => {
    setBusy(true);
    try {
      await api.deleteRestaurant(restaurant.id);
      notify(`"${restaurant.title}" was deleted.`);
      navigate('/owner', { replace: true });
    } catch (err) {
      notify(err.message, 'error');
      setBusy(false);
      setConfirmOpen(false);
    }
  };

  if (error) {
    return (
      <Paper variant="outlined" sx={{ textAlign: 'center', py: 8, px: 3, maxWidth: 480, mx: 'auto', borderRadius: 4 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          {error.status === 404 ? 'Restaurant not found' : 'Could not load restaurant'}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {error.status === 404 ? 'It may have been removed by its owner.' : error.message}
        </Typography>
        <Button component={RouterLink} to="/" variant="contained">
          Back to restaurants
        </Button>
      </Paper>
    );
  }
  if (!restaurant || String(restaurant.id) !== id) return <FullPageSpinner />;

  const r = restaurant;
  return (
    <>
      <Button
        startIcon={<ArrowBackIcon sx={{ fontSize: 18 }} />}
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
        sx={{ mb: 3, color: 'text.secondary', px: 1.5, '&:hover': { color: 'text.primary' } }}
      >
        Back
      </Button>

      <Grid container spacing={{ xs: 3, md: 5 }} alignItems="flex-start">
        <Grid item xs={12} md={6}>
          <Box
            sx={{
              borderRadius: 4,
              overflow: 'hidden',
              border: '1px solid',
              borderColor: 'divider',
              aspectRatio: '16 / 10',
              bgcolor: '#EFECE6',
            }}
          >
            <RestaurantImage src={r.image_url} alt={r.title} sx={{ width: '100%', height: '100%' }} />
          </Box>
        </Grid>

        <Grid item xs={12} md={6}>
          <Stack direction="row" spacing={0.75} sx={{ mb: 1.5, flexWrap: 'wrap', rowGap: 0.75 }}>
            {r.cuisines.map((c) => (
              <Chip
                key={c.id}
                label={c.name}
                size="small"
                sx={{ bgcolor: '#F4F4F5', color: 'text.primary', fontWeight: 600, fontSize: '0.75rem' }}
              />
            ))}
          </Stack>

          <Typography variant="h3" sx={{ fontSize: { xs: '1.85rem', sm: '2.25rem' }, wordBreak: 'break-word', mb: 1.25 }}>
            {r.title}
          </Typography>

          <Stack direction="row" flexWrap="wrap" spacing={2} rowGap={0.75} sx={{ color: 'text.secondary', mb: 2.5 }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
              <PlaceOutlinedIcon sx={{ fontSize: 18 }} />
              <Typography variant="body2" fontWeight={500}>{r.location}</Typography>
            </Box>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
              <StorefrontOutlinedIcon sx={{ fontSize: 17 }} />
              <Typography variant="body2">By {r.owner.name}</Typography>
            </Box>
          </Stack>

          <Paper
            variant="outlined"
            sx={{
              p: 2,
              mb: 2.5,
              borderRadius: 3,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 2,
              bgcolor: 'background.paper',
            }}
          >
            {r.review_count > 0 ? (
              <>
                <Typography variant="h4" sx={{ fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                  {r.avg_rating.toFixed(1)}
                </Typography>
                <Divider orientation="vertical" flexItem />
                <RatingSummary avg={r.avg_rating} count={r.review_count} size="medium" />
              </>
            ) : (
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                No ratings yet
              </Typography>
            )}
          </Paper>

          <Typography sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.75, color: 'text.primary' }}>
            {r.description}
          </Typography>

          <Typography sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.75, color: 'text.primary' }}>
            {r.website}
          </Typography>

          {r.is_mine && (
            <Stack direction="row" spacing={1.25} sx={{ mt: 3 }}>
              <Button
                variant="contained"
                startIcon={<EditOutlinedIcon sx={{ fontSize: 18 }} />}
                component={RouterLink}
                to={`/owner/restaurants/${r.id}/edit`}
              >
                Edit restaurant
              </Button>
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteOutlineIcon sx={{ fontSize: 18 }} />}
                onClick={() => setConfirmOpen(true)}
              >
                Delete
              </Button>
            </Stack>
          )}
        </Grid>
      </Grid>

      <Divider sx={{ my: { xs: 4, md: 5 } }} />

      <Box sx={{ maxWidth: 780 }}>
        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 2.5 }}>
          <Typography variant="h5" fontWeight={800}>
            Reviews
          </Typography>
          <Chip
            size="small"
            label={r.review_count}
            sx={{ height: 24, fontWeight: 700, bgcolor: 'rgba(24, 24, 27, 0.07)', fontVariantNumeric: 'tabular-nums' }}
          />
        </Stack>

        {user.role === 'reviewer' && (
          <ReviewForm restaurantId={r.id} myReview={r.my_review} onChanged={onReviewChanged} />
        )}
        <ReviewList restaurantId={r.id} version={reviewsVersion} />
      </Box>

      <ConfirmDialog
        open={confirmOpen}
        busy={busy}
        title="Delete restaurant?"
        message={`"${r.title}" and all of its reviews will be permanently deleted.`}
        onConfirm={deleteRestaurant}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  );
}
