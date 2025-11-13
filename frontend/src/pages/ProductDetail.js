import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Container,
  Grid,
  Typography,
  Box,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Chip,
  Card,
  CardMedia,
  CardContent,
  Alert,
  Divider,
} from '@mui/material';
import { ShoppingCart, Favorite } from '@mui/icons-material';
import { useProduct, useRelatedProducts } from '../hooks/useProducts';
import { addToCart } from '../store/cartSlice';
import { toggleWishlist } from '../store/wishlistSlice';

const ProductDetail = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [addToCartLoading, setAddToCartLoading] = useState(false);
  const [message, setMessage] = useState('');

  const { data: productData, isLoading, error } = useProduct(slug);
  const { data: relatedData } = useRelatedProducts(slug, 4);

  const product = productData?.data?.product;
  const relatedProducts = relatedData?.data?.products || [];
  
  const isInWishlist = product && wishlistItems.some(item => item._id === product._id);

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      setMessage('Te rugăm să te autentifici pentru a adăuga la favorite');
      return;
    }

    try {
      const result = await dispatch(toggleWishlist(product._id)).unwrap();
      setMessage(isInWishlist ? 'Produs eliminat din favorite cu succes!' : 'Produs adăugat la favorite cu succes!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      const errorMessage = typeof error === 'string' ? error : error?.message || 'Eroare la actualizarea listei de favorite';
      setMessage(errorMessage);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      setMessage('Te rugăm să te autentifici pentru a adăuga produse în coș');
      return;
    }

    if (!selectedSize) {
      setMessage('Te rugăm să selectezi o mărime');
      return;
    }

    try {
      setAddToCartLoading(true);
      setMessage('');
      
      await dispatch(addToCart({
        productId: product._id,
        quantity,
        size: selectedSize,
      })).unwrap();
      
      setMessage('Produs adăugat în coș cu succes!');
    } catch (error) {
      const errorMessage = typeof error === 'string' ? error : error?.message || 'Eroare la adăugarea în coș';
      setMessage(errorMessage);
    } finally {
      setAddToCartLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <Typography>Se încarcă produsul...</Typography>
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <Typography color="error">Produsul nu a fost găsit</Typography>
      </Container>
    );
  }

  const availableSizes = product.sizes?.filter(size => size.stock > 0) || [];
  const selectedSizeStock = product.sizes?.find(size => size.size === selectedSize)?.stock || 0;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Box>
            <Box
              component="img"
              src={product.images?.[selectedImageIndex]?.url || '/placeholder-product.jpg'}
              alt={product.name}
              sx={{
                width: '100%',
                height: 500,
                objectFit: 'cover',
                borderRadius: 2,
                mb: 2,
              }}
            />
            
            {product.images?.length > 1 && (
              <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto' }}>
                {product.images.map((image, index) => (
                  <Box
                    key={index}
                    component="img"
                    src={image.url}
                    alt={`${product.name} ${index + 1}`}
                    onClick={() => setSelectedImageIndex(index)}
                    sx={{
                      width: 80,
                      height: 80,
                      objectFit: 'cover',
                      borderRadius: 1,
                      cursor: 'pointer',
                      border: selectedImageIndex === index ? 2 : 1,
                      borderColor: selectedImageIndex === index ? 'primary.main' : 'grey.300',
                    }}
                  />
                ))}
              </Box>
            )}
          </Box>
        </Grid>

        <Grid item xs={12} md={6}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              {product.name}
            </Typography>
            
            {product.brand && (
              <Typography variant="h6" color="text.secondary" gutterBottom>
                {product.brand}
              </Typography>
            )}
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Typography variant="h5" color="primary">
                {product.currentPrice} {product.currency}
              </Typography>
              {product.salePrice && (
                <Typography
                  variant="h6"
                  sx={{ textDecoration: 'line-through', opacity: 0.6 }}
                >
                  {product.price} {product.currency}
                </Typography>
              )}
              {product.isOnSale && (
                <Chip
                  label={`-${product.discountPercentage}%`}
                  color="secondary"
                />
              )}
            </Box>

            <Typography variant="body1" sx={{ mb: 3 }}>
              {product.description}
            </Typography>

            {message && (
              <Alert 
                severity={message.toLowerCase().includes('succes') ? 'success' : 'error'} 
                sx={{ mb: 2 }}
              >
                {message}
              </Alert>
            )}

            {availableSizes.length > 0 && (
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Mărime</InputLabel>
                <Select
                  value={selectedSize}
                  label="Mărime"
                  onChange={(e) => setSelectedSize(e.target.value)}
                >
                  {availableSizes.map((size) => (
                    <MenuItem key={size.size} value={size.size}>
                      {size.size} ({size.stock} disponibile)
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <TextField
              type="number"
              label="Cantitate"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              inputProps={{ min: 1, max: selectedSizeStock }}
              sx={{ mb: 3, width: 120 }}
            />

            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<ShoppingCart />}
                onClick={handleAddToCart}
                disabled={addToCartLoading || availableSizes.length === 0}
                sx={{ flex: 1 }}
              >
                {addToCartLoading ? 'Se adaugă...' : 'Adaugă în Coș'}
              </Button>
              
              <Button
                variant={isInWishlist ? "contained" : "outlined"}
                size="large"
                startIcon={<Favorite />}
                onClick={handleToggleWishlist}
                color={isInWishlist ? "secondary" : "primary"}
              >
                {isInWishlist ? 'În Favorite' : 'Adaugă la Favorite'}
              </Button>
            </Box>

            <Divider sx={{ my: 3 }} />
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Material
              </Typography>
              <Typography variant="body2">
                {product.material || 'Nespecificat'}
              </Typography>
            </Box>
            
            {product.careInstructions && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Instrucțiuni de Îngrijire
                </Typography>
                <Typography variant="body2">
                  {product.careInstructions}
                </Typography>
              </Box>
            )}
            
            {product.colors?.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Culori Disponibile
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {product.colors.map((color, index) => (
                    <Chip
                      key={index}
                      label={color.name}
                      sx={{
                        backgroundColor: color.hexCode,
                        color: 'white',
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>

      {relatedProducts.length > 0 && (
        <Box sx={{ mt: 8 }}>
          <Typography variant="h5" gutterBottom>
            Produse Similare
          </Typography>
          
          <Grid container spacing={3}>
            {relatedProducts.map((relatedProduct) => (
              <Grid item xs={12} sm={6} md={3} key={relatedProduct._id}>
                <Card
                  component="a"
                  href={`/products/${relatedProduct.slug}`}
                  sx={{
                    textDecoration: 'none',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <CardMedia
                    component="img"
                    height="200"
                    image={relatedProduct.primaryImage?.url || '/placeholder-product.jpg'}
                    alt={relatedProduct.name}
                  />
                  <CardContent>
                    <Typography variant="h6" gutterBottom noWrap>
                      {relatedProduct.name}
                    </Typography>
                    <Typography variant="h6" color="primary">
                      {relatedProduct.currentPrice} {relatedProduct.currency}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Container>
  );
};

export default ProductDetail;
