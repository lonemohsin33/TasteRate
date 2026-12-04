import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import {
  Alert, Autocomplete, Box, Button, Chip, FormHelperText, Paper, Stack, TextField, Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { FullPageSpinner } from '../components/RequireAuth';
import { useNotify } from '../context/NotifyContext';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_CUISINES = 5;

export default function RestaurantFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const notify = useNotify();

  const [cuisineOptions, setCuisineOptions] = useState([]);
  const [form, setForm] = useState({ title: '', location: '', website: '', description: '', cuisines: [] });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [existingImage, setExistingImage] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loadError, setLoadError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const ctl = new AbortController();
    setLoading(true);
    Promise.all([api.cuisines(), isEdit ? api.restaurant(id, ctl.signal) : Promise.resolve(null)])
      .then(([c, d]) => {
        setCuisineOptions(c.items);
        if (d) {
          const r = d.restaurant;
          if (!r.is_mine) {
            setLoadError({ status: 403, message: 'You can only edit restaurants you own.' });
            return;
          }
          setForm({ title: r.title, location: r.location, description: r.description, cuisines: r.cuisines, website: r.website });
          setExistingImage(r.image_url);
        }
      })
      .catch((err) => err.name !== 'AbortError' && setLoadError(err))
      .finally(() => setLoading(false));
    return () => ctl.abort();
  }, [id, isEdit]);

  // Release object URLs to avoid leaking memory
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleFile = (file) => {
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, image: 'Image must be a JPEG, PNG, GIF or WebP file.' }));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({ ...prev, image: 'Image must be 5 MB or smaller.' }));
      return;
    }
    setErrors((prev) => ({ ...prev, image: undefined }));
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const onImage = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    handleFile(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  const validate = () => {
    const errs = {};
    const len = (s) => s.trim().length;
    if (len(form.title) < 2 || len(form.title) > 120) errs.title = 'Title must be 2–120 characters.';
    if (len(form.location) < 2 || len(form.location) > 200) errs.location = 'Location must be 2–200 characters.';
    if (len(form.description) < 10 || len(form.description) > 2000) errs.description = 'Description must be 10–2000 characters.';
    if (form.cuisines.length === 0) errs.cuisine_ids = 'Select at least one cuisine.';
    if (form.cuisines.length > MAX_CUISINES) errs.cuisine_ids = `Select at most ${MAX_CUISINES} cuisines.`;
    if (!isEdit && !imageFile) errs.image = 'A preview image is required.';
    if (form.website.length ===0) errs.website = 'Website field should not be empty.'
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;

    const fd = new FormData();
    fd.append('title', form.title.trim());
    fd.append('location', form.location.trim());
    fd.append('description', form.description.trim());
    fd.append('website', form.website.trim());
    form.cuisines.forEach((c) => fd.append('cuisine_ids', c.id));
    if (imageFile) fd.append('image', imageFile);

    setBusy(true);
    try {
      const res = isEdit ? await api.updateRestaurant(id, fd) : await api.createRestaurant(fd);
      notify(isEdit ? 'Restaurant updated.' : 'Restaurant created.');
      navigate(`/restaurants/${res.restaurant.id}`, { replace: isEdit });
    } catch (err) {
      setErrors(err.fields || {});
      setFormError(err.message);
      setBusy(false);
    }
  };

  if (loading) return <FullPageSpinner />;
  if (loadError) {
    return (
      <Paper variant="outlined" sx={{ textAlign: 'center', py: 8, px: 3, maxWidth: 480, mx: 'auto', borderRadius: 4 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          {loadError.status === 404 ? 'Restaurant not found' : 'Cannot edit this restaurant'}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>{loadError.message}</Typography>
        <Button component={RouterLink} to="/owner" variant="contained">Back to my restaurants</Button>
      </Paper>
    );
  }

  const imageSrc = preview || existingImage;
  return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      <Button
        startIcon={<ArrowBackIcon sx={{ fontSize: 18 }} />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2.5, color: 'text.secondary', px: 1.5, '&:hover': { color: 'text.primary' } }}
      >
        Back
      </Button>

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 4 }}>
        <Typography variant="overline" sx={{ color: 'secondary.main', fontWeight: 700, letterSpacing: '0.1em' }}>
          {isEdit ? 'Edit Listing' : 'New Listing'}
        </Typography>
        <Typography variant="h4" sx={{ mt: 0.25, mb: 0.5 }}>
          {isEdit ? 'Update restaurant' : 'Add a restaurant'}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {isEdit ? 'Update your venue details, cuisines, or preview photo.' : 'Fill in the details below to publish your restaurant.'}
        </Typography>

        {formError && <Alert severity="error" sx={{ mb: 2.5 }}>{formError}</Alert>}

        <Box component="form" noValidate onSubmit={submit}>
          <TextField
            label="Restaurant title"
            fullWidth
            margin="normal"
            required
            value={form.title}
            onChange={set('title')}
            error={!!errors.title}
            helperText={errors.title || `${form.title.length}/120`}
            inputProps={{ maxLength: 120 }}
          />
          <TextField
            label="Location"
            fullWidth
            margin="normal"
            required
            value={form.location}
            onChange={set('location')}
            error={!!errors.location}
            helperText={errors.location || 'Street address and city'}
            inputProps={{ maxLength: 200 }}
          />
          <TextField
            label="Description"
            fullWidth
            margin="normal"
            required
            multiline
            minRows={4}
            value={form.description}
            onChange={set('description')}
            error={!!errors.description}
            helperText={errors.description || `${form.description.length}/2000`}
            inputProps={{ maxLength: 2000 }}
          />

          <TextField
            label="website"
            fullWidth
            margin="normal"
            required
            minRows={1}
            value={form.website}
            onChange={set('website')}
            error={!!errors.website}
            helperText={'Enter a website for the restaurant.'}
            inputProps={{ maxLength: 1000 }}
          />

          <Autocomplete
            multiple
            options={cuisineOptions}
            value={form.cuisines}
            getOptionLabel={(o) => o.name}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            getOptionDisabled={(option) => form.cuisines.length >= MAX_CUISINES && !form.cuisines.some((c) => c.id === option.id)}
            onChange={(_, v) => setForm({ ...form, cuisines: v })}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  size="small"
                  label={option.name}
                  {...getTagProps({ index })}
                  key={option.id}
                  sx={{ bgcolor: '#F4F4F5', fontWeight: 600 }}
                />
              ))
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Cuisines"
                margin="normal"
                required
                error={!!errors.cuisine_ids}
                helperText={errors.cuisine_ids || `Select 1 to ${MAX_CUISINES} cuisines`}
              />
            )}
          />

          <Box sx={{ mt: 2.5 }}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Preview image {isEdit ? '(optional on update)' : '*'}
            </Typography>

            <Box
              component="label"
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              sx={{
                display: 'block',
                position: 'relative',
                borderRadius: 3.5,
                border: '1.5px dashed',
                borderColor: errors.image ? 'error.main' : dragging ? 'secondary.main' : 'rgba(24, 24, 27, 0.2)',
                bgcolor: dragging ? alpha('#D94E1F', 0.04) : '#FAF9F7',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'border-color 150ms ease, background-color 150ms ease',
                '&:hover': { borderColor: 'primary.main' },
              }}
            >
              <input hidden type="file" accept={IMAGE_TYPES.join(',')} onChange={onImage} />
              {imageSrc ? (
                <Box sx={{ position: 'relative' }}>
                  <Box
                    component="img"
                    src={imageSrc}
                    alt="Preview"
                    sx={{ width: '100%', maxHeight: 280, objectFit: 'cover', display: 'block', bgcolor: '#EFECE6' }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 12,
                      right: 12,
                      px: 1.5,
                      py: 0.75,
                      borderRadius: 999,
                      bgcolor: 'rgba(24, 24, 27, 0.8)',
                      backdropFilter: 'blur(8px)',
                      color: '#FFFFFF',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.75,
                      fontSize: '0.8rem',
                      fontWeight: 600,
                    }}
                  >
                    <PhotoCameraOutlinedIcon sx={{ fontSize: 16 }} />
                    <span>Change photo</span>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ py: 5, px: 3, textAlign: 'center' }}>
                  <CloudUploadOutlinedIcon sx={{ fontSize: 34, color: 'text.secondary', mb: 1 }} />
                  <Typography variant="body2" fontWeight={600}>
                    Click to upload or drag and drop
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    JPEG, PNG, GIF or WebP up to 5 MB
                  </Typography>
                </Box>
              )}
            </Box>
            {errors.image && <FormHelperText error>{errors.image}</FormHelperText>}
            {preview && isEdit && (
              <Button
                size="small"
                sx={{ mt: 1 }}
                onClick={() => { setImageFile(null); setPreview(null); }}
              >
                Revert to current photo
              </Button>
            )}
          </Box>

          <Stack direction="row" spacing={1.5} sx={{ mt: 4 }}>
            <Button type="submit" variant="contained" size="large" disabled={busy}>
              {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Create restaurant'}
            </Button>
            <Button variant="outlined" size="large" onClick={() => navigate(-1)} disabled={busy}>
              Cancel
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
