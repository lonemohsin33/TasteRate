import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import { Box } from '@mui/material';
import { useEffect, useState } from 'react';

export default function RestaurantImage({ src, alt, className, sx }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <Box
        role="img"
        aria-label={alt}
        className={className}
        sx={{
          display: 'grid',
          placeItems: 'center',
          background: 'linear-gradient(135deg, #F4F1EC 0%, #E7E2DA 100%)',
          color: 'text.secondary',
          ...sx,
        }}
      >
        <RestaurantOutlinedIcon sx={{ fontSize: 36, opacity: 0.45 }} />
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={src}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setFailed(true)}
      sx={{
        display: 'block',
        objectFit: 'cover',
        bgcolor: '#EFECE6',
        ...sx,
      }}
    />
  );
}
