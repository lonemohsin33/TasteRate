import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { Box, Button, Grid, Stack, Typography } from '@mui/material';
import { useCallback, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { api } from '../api';
import ConfirmDialog from '../components/ConfirmDialog';
import ListStatus from '../components/ListStatus';
import RestaurantCard from '../components/RestaurantCard';
import RestaurantCardSkeleton from '../components/RestaurantCardSkeleton';
import { useNotify } from '../context/NotifyContext';
import useInfiniteList from '../hooks/useInfiniteList';

export default function OwnerDashboardPage() {
  const notify = useNotify();
  const fetchPage = useCallback((offset, signal) => api.myRestaurants({ offset }, signal), []);
  const list = useInfiniteList(fetchPage);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.deleteRestaurant(toDelete.id);
      list.removeItem(toDelete.id);
      notify(`"${toDelete.title}" was deleted.`);
      setToDelete(null);
    } catch (err) {
      if (err.status === 404) {
        list.removeItem(toDelete.id);
        setToDelete(null);
      }
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const isInitialLoading = list.loading && list.items.length === 0;

  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ sm: 'flex-end' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography
            variant="overline"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              color: 'secondary.main',
              fontWeight: 700,
              letterSpacing: '0.1em',
              lineHeight: 1.5,
            }}
          >
            <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'secondary.main' }} />
            Owner Studio
          </Typography>
          <Typography variant="h4" sx={{ mt: 0.5, mb: 0.5 }}>
            My restaurants
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: '0.97rem' }}>
            Manage your listings, photos, and diner reviews.
          </Typography>
        </Box>
        <Button variant="contained" size="large" startIcon={<AddIcon />} component={RouterLink} to="/owner/new">
          Add restaurant
        </Button>
      </Stack>

      <Grid container spacing={3}>
        {isInitialLoading
          ? Array.from({ length: 3 }).map((_, idx) => (
              <Grid item xs={12} sm={6} md={4} key={idx}>
                <RestaurantCardSkeleton />
              </Grid>
            ))
          : list.items.map((r) => (
              <Grid item xs={12} sm={6} md={4} key={r.id}>
                <RestaurantCard
                  restaurant={r}
                  actions={(
                    <>
                      <Button
                        size="small"
                        startIcon={<EditOutlinedIcon sx={{ fontSize: 16 }} />}
                        component={RouterLink}
                        to={`/owner/restaurants/${r.id}/edit`}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        startIcon={<DeleteOutlineIcon sx={{ fontSize: 16 }} />}
                        onClick={() => setToDelete(r)}
                      >
                        Delete
                      </Button>
                    </>
                  )}
                />
              </Grid>
            ))}
      </Grid>

      <ListStatus
        list={list}
        hideInitialLoader
        emptyText="You haven't added any restaurants yet."
        emptyAction={(
          <Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to="/owner/new">
            Add your first restaurant
          </Button>
        )}
      />

      <ConfirmDialog
        open={!!toDelete}
        busy={busy}
        title="Delete restaurant?"
        message={toDelete ? `"${toDelete.title}" and all of its reviews will be permanently deleted.` : ''}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
