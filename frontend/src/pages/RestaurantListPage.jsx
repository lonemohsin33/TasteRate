import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { Box, Button, Chip, Grid, InputLabel, MenuItem, Stack, Typography, FormControl, Select } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import ListStatus from '../components/ListStatus';
import RestaurantCard from '../components/RestaurantCard';
import RestaurantCardSkeleton from '../components/RestaurantCardSkeleton';
import useInfiniteList from '../hooks/useInfiniteList';

export default function RestaurantListPage() {
  const [params, setParams] = useSearchParams();
  const cuisine = params.get('cuisine') || '';
  const [cuisines, setCuisines] = useState([]);
  const minRating = params.get('min_rating')

  useEffect(() => {
    api.cuisines().then((d) => setCuisines(d.items)).catch(() => setCuisines([]));
  }, []);

  const fetchPage = useCallback((offset, signal) => api.restaurants({ offset,
     cuisine, min_rating: minRating }, signal), [cuisine, minRating]);
  const list = useInfiniteList(fetchPage);

  const updateFilter = (key,value)=>{
    const next = new URLSearchParams(params)

    if(value) next.set(key,value);
    else next.delete(key)

    setParams(next, {replace: true})
  };
  const selectCuisine = (value) => {
    setParams(value ? { cuisine: value } : {}, { replace: true });
  };

  const activeCuisineName = cuisines.find((c) => String(c.id) === cuisine)?.name;
  const isInitialLoading = list.loading && list.items.length === 0;

  const ratingSelectvalue = ['2', '3', '4', '5'].includes(minRating)? minRating: ''

  return (
    <>
      <Box sx={{ mb: 3.5 }}>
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
          Discover
        </Typography>
        <Typography variant="h4" sx={{ mt: 0.5, mb: 0.75 }}>
          {activeCuisineName ? `${activeCuisineName} restaurants` : 'Top-rated restaurants'}
        </Typography>
        <Typography color="text.secondary" sx={{ fontSize: '0.97rem' }}>
          Sorted by community rating, best rated first.
        </Typography>
      </Box>
      
      <FormControl size = "small" sx= {{minWidth:200}}>
        <InputLabel id="minimum-rating-filter">
        Minimum Rating
        </InputLabel>
        <Select labelId= "minimum-rating-filter"
        label = "Minimum rating"
        value = {ratingSelectvalue}
        onChange= {(e)=> updateFilter('min_rating', e.target.value)}
        >
          <MenuItem value="">Any rating</MenuItem>
          <MenuItem value="2">2+ stars</MenuItem>
          <MenuItem value="3">3+ stars</MenuItem>
          <MenuItem value="4">4+ stars</MenuItem>
          <MenuItem value="5">5 stars</MenuItem>

        </Select>

      </FormControl>

      <Box sx={{ mb: 3.5 }}>
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{
            flexWrap: { xs: 'nowrap', md: 'wrap' },
            overflowX: { xs: 'auto', md: 'visible' },
            rowGap: { md: 1 },
            pb: { xs: 1, md: 0 },
            '&::-webkit-scrollbar': { display: 'none' },
            scrollbarWidth: 'none',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: 'text.secondary', mr: 0.5, flexShrink: 0 }}>
            <TuneOutlinedIcon sx={{ fontSize: 16 }} />
            <Typography variant="caption" fontWeight={600}>
              Cuisine
            </Typography>
          </Stack>

          <Chip
            label="All"
            clickable
            onClick={() => selectCuisine('')}
            sx={{
              height: 32,
              px: 0.5,
              flexShrink: 0,
              fontSize: '0.82rem',
              fontWeight: 600,
              bgcolor: cuisine === '' ? 'primary.main' : 'background.paper',
              color: cuisine === '' ? 'primary.contrastText' : 'text.primary',
              border: '1px solid',
              borderColor: cuisine === '' ? 'primary.main' : 'divider',
              '&:hover': {
                bgcolor: cuisine === '' ? 'primary.light' : 'rgba(24, 24, 27, 0.04)',
              },
            }}
          />

          {cuisines.map((c) => {
            const active = String(c.id) === cuisine;
            return (
              <Chip
                key={c.id}
                label={c.name}
                clickable
                onClick={() => selectCuisine(active ? '' : String(c.id))}
                sx={{
                  height: 32,
                  px: 0.5,
                  flexShrink: 0,
                  fontSize: '0.82rem',
                  fontWeight: active ? 600 : 500,
                  bgcolor: active ? 'primary.main' : 'background.paper',
                  color: active ? 'primary.contrastText' : 'text.secondary',
                  border: '1px solid',
                  borderColor: active ? 'primary.main' : 'divider',
                  '&:hover': {
                    bgcolor: active ? 'primary.light' : 'rgba(24, 24, 27, 0.04)',
                    color: active ? 'primary.contrastText' : 'text.primary',
                  },
                }}
              />
            );
          })}
        </Stack>
      </Box>

      <Grid container spacing={3}>
        {isInitialLoading
          ? Array.from({ length: 6 }).map((_, idx) => (
              <Grid item xs={12} sm={6} md={4} key={idx}>
                <RestaurantCardSkeleton />
              </Grid>
            ))
          : list.items.map((r) => (
              <Grid item xs={12} sm={6} md={4} key={r.id}>
                <RestaurantCard restaurant={r} />
              </Grid>
            ))}
      </Grid>

      <ListStatus
        list={list}
        hideInitialLoader
        emptyText={cuisine ? 'No restaurants match this cuisine yet.' : 'No restaurants listed yet.'}
        emptyAction={
          cuisine ? (
            <Button variant="outlined" size="small" onClick={() => selectCuisine('')}>
              Clear cuisine filter
            </Button>
          ) : null
        }
      />
    </>
  );
}
