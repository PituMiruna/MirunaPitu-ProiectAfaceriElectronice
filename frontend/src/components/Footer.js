import React from 'react';
import { Box, Container, Typography } from '@mui/material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: 'primary.main',
        color: 'white',
        py: 3,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            Miruna's Fashion
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Destinația ta pentru cele mai noi tendințe în modă și stiluri atemporale.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
