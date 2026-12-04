import AddIcon from '@mui/icons-material/Add';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import {
  AppBar, Avatar, Box, Button, Chip, Container, IconButton, Stack, Toolbar, Tooltip, Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navButtonSx = (active) => ({
    px: 1.75,
    py: 0.75,
    borderRadius: 999,
    fontSize: '0.875rem',
    color: active ? 'text.primary' : 'text.secondary',
    bgcolor: active ? 'rgba(24, 24, 27, 0.06)' : 'transparent',
    '&:hover': {
      bgcolor: active ? 'rgba(24, 24, 27, 0.08)' : 'rgba(24, 24, 27, 0.04)',
      color: 'text.primary',
    },
  });

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{
          bgcolor: alpha('#FAF9F7', 0.84),
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="lg" disableGutters sx={{ px: { xs: 2, sm: 3 } }}>
          <Toolbar disableGutters sx={{ minHeight: { xs: 62, sm: 68 }, gap: 1.5 }}>
            <Box
              component={RouterLink}
              to="/"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1.25,
                textDecoration: 'none',
                color: 'text.primary',
                mr: 'auto',
              }}
            >
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 2.25,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  display: 'grid',
                  placeItems: 'center',
                  position: 'relative',
                }}
              >
                <RestaurantMenuIcon sx={{ fontSize: 18 }} />
                <Box
                  sx={{
                    position: 'absolute',
                    top: -2,
                    right: -2,
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    bgcolor: 'secondary.main',
                    border: '2px solid #FAF9F7',
                  }}
                />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.125rem', letterSpacing: '-0.03em' }}>
                TasteRate
              </Typography>
            </Box>

            {user ? (
              <Stack direction="row" alignItems="center" spacing={1}>
                {user.role === 'owner' ? (
                  <>
                    <Button
                      component={RouterLink}
                      to="/owner"
                      sx={navButtonSx(pathname === '/owner')}
                    >
                      My restaurants
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<AddIcon sx={{ fontSize: 17 }} />}
                      component={RouterLink}
                      to="/owner/new"
                      sx={{ borderRadius: 999, px: 2, py: 0.75, fontSize: '0.85rem' }}
                    >
                      Add
                    </Button>
                  </>
                ) : (
                  <Button
                    component={RouterLink}
                    to="/restaurants"
                    sx={navButtonSx(pathname.startsWith('/restaurants'))}
                  >
                    Discover
                  </Button>
                )}

                <Box
                  sx={{
                    display: { xs: 'none', sm: 'flex' },
                    alignItems: 'center',
                    gap: 1,
                    pl: 1.5,
                    ml: 0.5,
                    borderLeft: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Avatar
                    sx={{
                      width: 28,
                      height: 28,
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      bgcolor: 'rgba(217, 78, 31, 0.12)',
                      color: 'secondary.dark',
                    }}
                  >
                    {user.name?.charAt(0).toUpperCase()}
                  </Avatar>
                  <Typography variant="body2" fontWeight={600} sx={{ maxWidth: 140 }} noWrap>
                    {user.name}
                  </Typography>
                  <Chip
                    size="small"
                    label={user.role === 'owner' ? 'Owner' : 'Reviewer'}
                    sx={{
                      height: 22,
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      bgcolor: 'rgba(24, 24, 27, 0.06)',
                      color: 'text.secondary',
                    }}
                  />
                </Box>

                <Tooltip title="Log out">
                  <IconButton
                    onClick={handleLogout}
                    size="small"
                    aria-label="Log out"
                    sx={{
                      ml: 0.5,
                      color: 'text.secondary',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 2.5,
                      p: 0.85,
                      '&:hover': { color: 'text.primary', bgcolor: 'rgba(24, 24, 27, 0.04)' },
                    }}
                  >
                    <LogoutOutlinedIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </Stack>
            ) : (
              <Stack direction="row" alignItems="center" spacing={1}>
                <Button component={RouterLink} to="/login" sx={navButtonSx(pathname === '/login')}>
                  Sign in
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  component={RouterLink}
                  to="/register"
                  sx={{ borderRadius: 999, px: 2.25, py: 0.75, fontSize: '0.85rem' }}
                >
                  Get started
                </Button>
              </Stack>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 5 }, px: { xs: 2, sm: 3 }, flexGrow: 1 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
