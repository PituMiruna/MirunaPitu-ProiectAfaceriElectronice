import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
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
import { loginUser, clearError } from '../store/authSlice';
import { authService } from '../services/authService';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);
  const [localError, setLocalError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  useEffect(() => {
    dispatch(clearError());
    setLocalError('');
    
    const urlParams = new URLSearchParams(location.search);
    const urlError = urlParams.get('error');
    if (urlError) {
      setLocalError('Autentificare eșuată. Te rugăm să încerci din nou.');
    }
  }, [dispatch, location]);

  const onSubmit = async (data) => {
    try {
      setLocalError('');
      await dispatch(loginUser(data)).unwrap();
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
        <title>Autentificare - Miruna's Fashion</title>
        <meta name="description" content="Autentifică-te în contul tău Miruna's Fashion." />
      </Helmet>

      <Paper elevation={3} sx={{ p: 4 }}>
        <Box textAlign="center" mb={3}>
          <Typography variant="h4" component="h1" gutterBottom>
            Bine ai revenit
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Autentifică-te în contul tău
          </Typography>
        </Box>

        {displayError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {displayError}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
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

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ mt: 3, mb: 2 }}
          >
            {loading ? <CircularProgress size={24} /> : 'Autentificare'}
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
            Nu ai cont?{' '}
            <Link
              to="/register"
              style={{ color: 'inherit', textDecoration: 'underline' }}
            >
              Înregistrează-te aici
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Login;
