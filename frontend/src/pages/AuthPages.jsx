import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Alert, Box, Button, FormControl, FormHelperText, FormLabel, IconButton, InputAdornment,
  Link, Paper, Radio, RadioGroup, Stack, TextField, Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/;

function AuthCard({ title, subtitle, children }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: { xs: 2, sm: 5 },
        position: 'relative',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: -40,
          width: 480,
          maxWidth: '100%',
          height: 260,
          background: 'radial-gradient(circle at 50% 35%, rgba(217, 78, 31, 0.08), transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <Paper
        variant="outlined"
        sx={{
          position: 'relative',
          p: { xs: 3, sm: 4.5 },
          width: '100%',
          maxWidth: 460,
          borderRadius: 4,
          boxShadow: '0 20px 50px -24px rgba(24, 24, 27, 0.14)',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 2.5 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 2,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <RestaurantMenuIcon sx={{ fontSize: 17 }} />
          </Box>
          <Typography variant="subtitle1" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
            TasteRate
          </Typography>
        </Stack>
        <Typography variant="h5" fontWeight={800} sx={{ mb: 0.5 }}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          {subtitle}
        </Typography>
        {children}
      </Paper>
    </Box>
  );
}

function PasswordField({ label, value, onChange, error, helperText, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <TextField
      label={label}
      type={show ? 'text' : 'password'}
      fullWidth
      margin="normal"
      autoComplete={autoComplete}
      value={value}
      onChange={onChange}
      error={error}
      helperText={helperText}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow((s) => !s)}
              edge="end"
              size="small"
            >
              {show ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}

const ROLE_OPTIONS = [
  {
    value: 'reviewer',
    title: 'Reviewer',
    desc: 'Discover & rate spots',
    Icon: ExploreOutlinedIcon,
  },
  {
    value: 'owner',
    title: 'Owner',
    desc: 'List & manage venues',
    Icon: StorefrontOutlinedIcon,
  },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!EMAIL_RE.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (!form.password) errs.password = 'Password is required.';
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await login(form.email.trim(), form.password);
      const fromLoc = location.state?.from;
      const from = fromLoc?.pathname ? `${fromLoc.pathname}${fromLoc.search || ''}` : '/';
      navigate(fromLoc?.pathname && fromLoc.pathname !== '/login' ? from : '/', { replace: true });
    } catch (err) {
      setErrors(err.fields || {});
      setFormError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to explore curated dining spots and reviews.">
      {formError && <Alert severity="error" sx={{ mb: 2 }}>{formError}</Alert>}
      <Box component="form" noValidate onSubmit={submit}>
        <TextField
          label="Email address"
          type="email"
          fullWidth
          margin="normal"
          autoComplete="email"
          autoFocus
          value={form.email}
          onChange={set('email')}
          error={!!errors.email}
          helperText={errors.email}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={set('password')}
          error={!!errors.password}
          helperText={errors.password}
        />
        <Button type="submit" variant="contained" fullWidth size="large" sx={{ mt: 2.5 }} disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5, textAlign: 'center' }}>
        New to TasteRate?{' '}
        <Link component={RouterLink} to="/register" fontWeight={600} color="secondary.main" underline="hover">
          Create an account
        </Link>
      </Typography>
    </AuthCard>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'reviewer' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const errs = {};
    const name = form.name.trim();
    if (name.length < 2 || name.length > 80) errs.name = 'Name must be 2–80 characters.';
    if (!EMAIL_RE.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (form.password.length < 8 || form.password.length > 128) errs.password = 'Password must be 8–128 characters.';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) errs.password = 'Use at least one letter and one number.';
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match.';
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const { name, email, password, role } = form;
      await register({ name: name.trim(), email: email.trim(), password, role });
      navigate('/', { replace: true });
    } catch (err) {
      setErrors(err.fields || {});
      setFormError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Create your account" subtitle="Join as a food reviewer or manage your own restaurants.">
      {formError && <Alert severity="error" sx={{ mb: 2 }}>{formError}</Alert>}
      <Box component="form" noValidate onSubmit={submit}>
        <TextField
          label="Full name"
          fullWidth
          margin="normal"
          autoComplete="name"
          autoFocus
          value={form.name}
          onChange={set('name')}
          error={!!errors.name}
          helperText={errors.name}
        />
        <TextField
          label="Email address"
          type="email"
          fullWidth
          margin="normal"
          autoComplete="email"
          value={form.email}
          onChange={set('email')}
          error={!!errors.email}
          helperText={errors.email}
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          value={form.password}
          onChange={set('password')}
          error={!!errors.password}
          helperText={errors.password || 'At least 8 characters, with a letter and a number.'}
        />
        <PasswordField
          label="Confirm password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={set('confirm')}
          error={!!errors.confirm}
          helperText={errors.confirm}
        />

        <FormControl fullWidth margin="normal" error={!!errors.role}>
          <FormLabel sx={{ fontSize: '0.82rem', fontWeight: 600, mb: 1, color: 'text.primary' }}>
            Account type
          </FormLabel>
          <RadioGroup
            value={form.role}
            onChange={set('role')}
            sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}
          >
            {ROLE_OPTIONS.map(({ value, title, desc, Icon }) => {
              const selected = form.role === value;
              return (
                <Paper
                  key={value}
                  component="label"
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    borderRadius: 3,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.5,
                    position: 'relative',
                    borderColor: selected ? 'primary.main' : 'divider',
                    bgcolor: selected ? alpha('#18181B', 0.03) : 'background.paper',
                    boxShadow: selected ? '0 0 0 1px #18181B' : 'none',
                    transition: 'all 150ms ease',
                    '&:hover': { borderColor: 'rgba(24, 24, 27, 0.35)' },
                  }}
                >
                  <Radio
                    value={value}
                    size="small"
                    sx={{ position: 'absolute', top: 6, right: 6, p: 0.5 }}
                  />
                  <Icon sx={{ fontSize: 20, color: selected ? 'secondary.main' : 'text.secondary' }} />
                  <Typography variant="body2" fontWeight={700}>
                    {title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.3 }}>
                    {desc}
                  </Typography>
                </Paper>
              );
            })}
          </RadioGroup>
          {errors.role && <FormHelperText>{errors.role}</FormHelperText>}
        </FormControl>

        <Button type="submit" variant="contained" fullWidth size="large" sx={{ mt: 2 }} disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </Button>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5, textAlign: 'center' }}>
        Already have an account?{' '}
        <Link component={RouterLink} to="/login" fontWeight={600} color="secondary.main" underline="hover">
          Sign in
        </Link>
      </Typography>
    </AuthCard>
  );
}
