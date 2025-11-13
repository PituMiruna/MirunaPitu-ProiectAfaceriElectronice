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
  TextField,
  Divider,
  Alert,
} from '@mui/material';
import { Add, Remove, Delete } from '@mui/icons-material';
import { fetchCart, updateCartItem, removeFromCart } from '../store/cartSlice';

const Cart = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { items, summary, loading, error } = useSelector((state) => state.cart);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [dispatch, isAuthenticated]);

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity > 0) {
      dispatch(updateCartItem({ itemId, quantity: newQuantity }));
    }
  };

  const handleRemoveItem = (itemId) => {
    dispatch(removeFromCart(itemId));
  };

  if (!isAuthenticated) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>
          Te rugăm să te autentifici
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Trebuie să fii autentificat pentru a vedea coșul de cumpărături.
        </Typography>
        <Button variant="contained" component={Link} to="/login">
          Autentificare
        </Button>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography>Se încarcă coșul...</Typography>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>
          Coșul tău este gol
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Începe să cumperi pentru a adăuga produse în coș.
        </Typography>
        <Button variant="contained" component={Link} to="/products">
          Cumpără Acum
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Helmet>
        <title>Coș de Cumpărături - Miruna's Fashion</title>
        <meta name="description" content="Vezi produsele din coșul tău de cumpărături și finalizează comanda." />
      </Helmet>

      <Typography variant="h4" gutterBottom>
        Coș de Cumpărături
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {items.filter(item => item.product).map((item) => (
            <Card key={item._id} sx={{ mb: 2 }}>
              <CardContent>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={3}>
                    {item.product && (
                      <Box
                        component="img"
                        src={item.product.images?.[0]?.url || '/placeholder-product.jpg'}
                        alt={item.product.name}
                        sx={{
                          width: '100%',
                          height: 120,
                          objectFit: 'cover',
                          borderRadius: 1,
                        }}
                      />
                    )}
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <Typography variant="h6" gutterBottom>
                      {item.product.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Mărime: {item.size}
                    </Typography>
                    <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                      {item.product.currentPrice} {item.product.currency}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={3}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                      >
                        <Remove />
                      </IconButton>
                      
                      <TextField
                        size="small"
                        value={item.quantity}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 1;
                          handleQuantityChange(item._id, value);
                        }}
                        inputProps={{ min: 1, style: { textAlign: 'center', width: 60 } }}
                      />
                      
                      <IconButton
                        size="small"
                        onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                      >
                        <Add />
                      </IconButton>
                      
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleRemoveItem(item._id)}
                        sx={{ ml: 1 }}
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Sumar Comandă
              </Typography>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Produse ({summary.totalItems}):</Typography>
                <Typography>{summary.subtotal.toFixed(2)} RON</Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Livrare:</Typography>
                <Typography>Gratuită</Typography>
              </Box>
              
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6">Total:</Typography>
                <Typography variant="h6" color="primary">
                  {summary.subtotal.toFixed(2)} RON
                </Typography>
              </Box>
              
              <Button
                fullWidth
                variant="contained"
                size="large"
                sx={{ mb: 2 }}
                onClick={() => {
                  const orderData = {
                    items: items.map(item => ({
                      productId: item.product._id,
                      name: item.product.name,
                      quantity: item.quantity,
                      size: item.size
                    })),
                    shippingAddress: {
                      firstName: user?.firstName || 'Client',
                      lastName: user?.lastName || 'Magazin',
                      street: 'Adresa de livrare',
                      city: 'București',
                      zipCode: '010101',
                      country: 'România'
                    },
                    paymentMethod: 'cash_on_delivery'
                  };
                  
                  fetch('http://localhost:5000/api/orders', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify(orderData)
                  })
                  .then(res => res.json())
                  .then(data => {
                    if (data.success) {
                      alert('✅ Comanda a fost plasată cu succes! Coșul a fost golit.');
                      window.location.reload();
                    } else {
                      alert('❌ Eroare: ' + data.message);
                    }
                  })
                  .catch(err => {
                    alert('❌ Eroare la plasarea comenzii');
                    console.error(err);
                  });
                }}
              >
                Finalizează Comanda
              </Button>
              
              <Button
                fullWidth
                variant="outlined"
                component={Link}
                to="/products"
              >
                Continuă Cumpărăturile
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Cart;
