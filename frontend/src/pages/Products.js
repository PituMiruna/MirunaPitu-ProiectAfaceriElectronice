import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Box,
  Chip,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
} from '@mui/material';
import { Link } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';

const Products = () => {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 12,
    sortBy: 'createdAt',
    sortOrder: 'desc',
    search: '',
  });

  const { data: productsData, isLoading, error } = useProducts(filters);

  const products = productsData?.data?.products || [];
  const pagination = productsData?.data?.pagination || {};

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1, 
    }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const searchTerm = formData.get('search');
    handleFilterChange('search', searchTerm);
  };

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <Typography>Se încarcă produsele...</Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <Typography color="error">Eroare la încărcarea produselor: {error.message}</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Helmet>
        <title>Produse - Miruna's Fashion</title>
        <meta name="description" content="Explorează colecția completă de produse de modă la Miruna's Fashion. Îmbrăcăminte de calitate pentru toate ocaziile." />
      </Helmet>

      <Typography variant="h4" gutterBottom>
        Toate Produsele
      </Typography>

      <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 8 }}>
          <TextField
            name="search"
            placeholder="Caută produse..."
            size="small"
            defaultValue={filters.search}
          />
          <Button type="submit" variant="outlined" size="small">
            Caută
          </Button>
        </form>

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Sortează după</InputLabel>
          <Select
            value={`${filters.sortBy}-${filters.sortOrder}`}
            label="Sortează după"
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split('-');
              setFilters(prev => ({ ...prev, sortBy, sortOrder }));
            }}
          >
            <MenuItem value="createdAt-desc">Cele mai noi</MenuItem>
            <MenuItem value="createdAt-asc">Cele mai vechi</MenuItem>
            <MenuItem value="price-asc">Preț: Crescător</MenuItem>
            <MenuItem value="price-desc">Preț: Descrescător</MenuItem>
            <MenuItem value="name-asc">Nume: A la Z</MenuItem>
            <MenuItem value="name-desc">Nume: Z la A</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {products.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            Nu s-au găsit produse
          </Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {products.map((product) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
                <Card
                  component={Link}
                  to={`/products/${product.slug}`}
                  sx={{
                    textDecoration: 'none',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 4,
                    },
                  }}
                >
                  <CardMedia
                    component="img"
                    height="250"
                    image={product.primaryImage?.url || '/placeholder-product.jpg'}
                    alt={product.name}
                    sx={{ objectFit: 'cover' }}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" component="h3" gutterBottom noWrap>
                      {product.name}
                    </Typography>
                    
                    {product.brand && (
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {product.brand}
                      </Typography>
                    )}
                    
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ 
                        mb: 2,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {product.shortDescription || product.description}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography variant="h6" color="primary">
                        {product.currentPrice} {product.currency}
                      </Typography>
                      {product.salePrice && (
                        <Typography
                          variant="body2"
                          sx={{ textDecoration: 'line-through', opacity: 0.6 }}
                        >
                          {product.price} {product.currency}
                        </Typography>
                      )}
                    </Box>
                    
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {product.isOnSale && (
                        <Chip
                          label={`-${product.discountPercentage}%`}
                          color="secondary"
                          size="small"
                        />
                      )}
                      {product.isFeatured && (
                        <Chip
                          label="Recomandat"
                          color="primary"
                          size="small"
                        />
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {pagination.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={pagination.totalPages}
                page={pagination.currentPage}
                onChange={(e, page) => handleFilterChange('page', page)}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </>
      )}
    </Container>
  );
};

export default Products;
