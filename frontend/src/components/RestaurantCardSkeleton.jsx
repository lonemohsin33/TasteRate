import { Box, Card, Skeleton, Stack } from '@mui/material';

export default function RestaurantCardSkeleton() {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Skeleton variant="rectangular" sx={{ width: '100%', aspectRatio: '16 / 10', height: 'auto' }} />
      <Box sx={{ p: 2.25 }}>
        <Skeleton variant="text" width="68%" height={26} />
        <Skeleton variant="text" width="48%" height={20} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="100%" height={18} />
        <Skeleton variant="text" width="82%" height={18} sx={{ mb: 1.5 }} />
        <Stack direction="row" spacing={0.75}>
          <Skeleton variant="rounded" width={64} height={24} sx={{ borderRadius: 999 }} />
          <Skeleton variant="rounded" width={72} height={24} sx={{ borderRadius: 999 }} />
        </Stack>
      </Box>
    </Card>
  );
}
