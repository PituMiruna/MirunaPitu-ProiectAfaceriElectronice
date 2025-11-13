import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  IconButton,
  CardMedia,
  Chip,
  Alert,
} from '@mui/material';
import { Delete, ShoppingCart } from '@mui/icons-material';
import { fetchWishlist, removeFromWishlist } from '../store/wishlistSlice';

const Wishlist = () => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { items, loading, error } = useSelector((state) => state.wishlist);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchWishlist());
    }
  }, [dispatch, isAuthenticated]);

  const handleRemove = (productId) => {
    dispatch(removeFromWishlist(productId));
  };

  if (!isAuthenticated) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>
          Te rugăm să te autentifici
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Trebuie să fii autentificat pentru a vedea lista de favorite.
        </Typography>
        <Button variant="contained" component={Link} to="/login">
          Autentifică-te
        </Button>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography>Se încarcă lista de favorite...</Typography>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>
          Lista de Favorite este Goală
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Adaugă produse în lista de favorite pentru a le salva pentru mai târziu.
        </Typography>
        <Button variant="contained" component={Link} to="/products">
          Descoperă Produse
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Helmet>
        <title>Lista de Favorite - Miruna's Fashion</title>
        <meta name="description" content="Vezi produsele tale favorite salvate pentru mai târziu." />
      </Helmet>

      <Typography variant="h4" gutterBottom>
        Lista Mea de Favorite
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        {items.length} {items.length === 1 ? 'produs' : 'produse'} în listă
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {items.filter(item => item).map((product) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
              }}
            >
              <IconButton
                onClick={() => handleRemove(product._id)}
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 1)',
                  },
                  zIndex: 1,
                }}
                size="small"
              >
                <Delete color="error" />
              </IconButton>

              <CardMedia
                component={Link}
                to={`/products/${product.slug}`}
                sx={{
                  height: 250,
                  textDecoration: 'none',
                  display: 'block',
                }}
              >
                <Box
                  component="img"
                  src={product.images?.[0]?.url || '/placeholder-product.jpg'}
                  alt={product.name}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              </CardMedia>

              <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Typography
                  variant="h6"
                  component={Link}
                  to={`/products/${product.slug}`}
                  sx={{
                    textDecoration: 'none',
                    color: 'inherit',
                    '&:hover': {
                      color: 'primary.main',
                    },
                    mb: 1,
                  }}
                  noWrap
                >
                  {product.name}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Typography variant="h6" color="primary">
                    {product.salePrice && product.salePrice < product.price
                      ? product.salePrice
                      : product.price}{' '}
                    RON
                  </Typography>
                  {product.salePrice && product.salePrice < product.price && (
                    <Typography
                      variant="body2"
                      sx={{ textDecoration: 'line-through', opacity: 0.6 }}
                    >
                      {product.price} RON
                    </Typography>
                  )}
                </Box>

                {product.salePrice && product.salePrice < product.price && (
                  <Chip
                    label={`-${Math.round(((product.price - product.salePrice) / product.price) * 100)}%`}
                    color="secondary"
                    size="small"
                    sx={{ mb: 2, alignSelf: 'flex-start' }}
                  />
                )}

                {product.sizes && product.sizes.length > 0 && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {product.sizes.reduce((total, size) => total + size.stock, 0) > 0
                      ? 'În stoc'
                      : 'Stoc epuizat'}
                  </Typography>
                )}

                <Button
                  variant="contained"
                  startIcon={<ShoppingCart />}
                  component={Link}
                  to={`/products/${product.slug}`}
                  fullWidth
                  sx={{ mt: 'auto' }}
                >
                  Vezi Produs
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default Wishlist;
