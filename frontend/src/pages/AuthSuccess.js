import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Container, Typography, CircularProgress, Box } from '@mui/material';
import { setUser } from '../store/authSlice';
import { authService } from '../services/authService';

const AuthSuccess = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (token) {
      localStorage.setItem('token', token);
      
      authService.getProfile()
        .then((response) => {
          if (response.success) {
            dispatch(setUser(response.data.user));
            navigate('/', { replace: true });
          } else {
            navigate('/login?error=auth_failed', { replace: true });
          }
        })
        .catch(() => {
          navigate('/login?error=auth_failed', { replace: true });
        });
    } else {
      navigate('/login?error=no_token', { replace: true });
    }
  }, [searchParams, dispatch, navigate]);

  return (
    <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
      <Box>
        <CircularProgress size={60} sx={{ mb: 3 }} />
        <Typography variant="h5" gutterBottom>
          Completing Authentication...
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Please wait while we sign you in.
        </Typography>
      </Box>
    </Container>
  );
};

export default AuthSuccess;
