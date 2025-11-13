import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Helmet } from 'react-helmet-async';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Divider,
  CircularProgress,
} from '@mui/material';
import { Google as GoogleIcon } from '@mui/icons-material';
import { registerUser, clearError } from '../store/authSlice';
import { authService } from '../services/authService';

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);
  const [localError, setLocalError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    dispatch(clearError());
    setLocalError('');
  }, [dispatch]);

  const onSubmit = async (data) => {
    try {
      setLocalError('');
      const { confirmPassword, ...registerData } = data;
      await dispatch(registerUser(registerData)).unwrap();
    } catch (err) {
      setLocalError(err);
    }
  };

  const handleGoogleLogin = () => {
    authService.googleLogin();
  };

  const displayError = error || localError;

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Helmet>
        <title>Înregistrare - Miruna's Fashion</title>
        <meta name="description" content="Creează un cont nou la Miruna's Fashion și bucură-te de o experiență de cumpărături personalizată." />
      </Helmet>

      <Paper elevation={3} sx={{ p: 4 }}>
        <Box textAlign="center" mb={3}>
          <Typography variant="h4" component="h1" gutterBottom>
            Creează Cont
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Alătură-te Miruna's Fashion astăzi
          </Typography>
        </Box>

        {displayError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {displayError}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="Prenume"
              margin="normal"
              {...register('firstName', {
                required: 'Prenumele este obligatoriu',
                minLength: {
                  value: 2,
                  message: 'Prenumele trebuie să aibă cel puțin 2 caractere',
                },
              })}
              error={!!errors.firstName}
              helperText={errors.firstName?.message}
            />

            <TextField
              fullWidth
              label="Nume"
              margin="normal"
              {...register('lastName', {
                required: 'Numele este obligatoriu',
                minLength: {
                  value: 2,
                  message: 'Numele trebuie să aibă cel puțin 2 caractere',
                },
              })}
              error={!!errors.lastName}
              helperText={errors.lastName?.message}
            />
          </Box>

          <TextField
            fullWidth
            label="Email"
            type="email"
            margin="normal"
            {...register('email', {
              required: 'Email-ul este obligatoriu',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Adresă de email invalidă',
              },
            })}
            error={!!errors.email}
            helperText={errors.email?.message}
          />

          <TextField
            fullWidth
            label="Parolă"
            type="password"
            margin="normal"
            {...register('password', {
              required: 'Parola este obligatorie',
              minLength: {
                value: 6,
                message: 'Parola trebuie să aibă cel puțin 6 caractere',
              },
            })}
            error={!!errors.password}
            helperText={errors.password?.message}
          />

          <TextField
            fullWidth
            label="Confirmă Parola"
            type="password"
            margin="normal"
            {...register('confirmPassword', {
              required: 'Te rugăm să confirmi parola',
              validate: (value) =>
                value === password || 'Parolele nu se potrivesc',
            })}
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ mt: 3, mb: 2 }}
          >
            {loading ? <CircularProgress size={24} /> : 'Creează Cont'}
          </Button>
        </form>

        <Divider sx={{ my: 3 }}>
          <Typography variant="body2" color="text.secondary">
            SAU
          </Typography>
        </Divider>

        <Button
          fullWidth
          variant="outlined"
          size="large"
          startIcon={<GoogleIcon />}
          onClick={handleGoogleLogin}
          sx={{ mb: 3 }}
        >
          Continuă cu Google
        </Button>

        <Box textAlign="center">
          <Typography variant="body2">
            Ai deja cont?{' '}
            <Link
              to="/login"
              style={{ color: 'inherit', textDecoration: 'underline' }}
            >
              Autentifică-te aici
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Register;
