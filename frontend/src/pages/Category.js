import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Chip,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import { useCategory } from '../hooks/useCategories';
import { useProducts } from '../hooks/useProducts';

const Category = () => {
  const { slug } = useParams();
  const { data: categoryData, isLoading: categoryLoading } = useCategory(slug);
  const [sortBy, setSortBy] = useState('createdAt-desc');
  const [page, setPage] = useState(1);
  
  const category = categoryData?.data?.category;
  
  const [sortField, sortOrder] = sortBy.split('-');
  
  const productsParams = category?._id ? {
    category: category._id,
    page,
    limit: 12,
    sortBy: sortField,
    sortOrder,
  } : null;
  
  const { data: productsData, isLoading: productsLoading } = useProducts(
    productsParams || { page: 1, limit: 1 }
  );

  const products = productsData?.data?.products || [];
  const pagination = productsData?.data?.pagination || {};

  if (categoryLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Se încarcă categoria...</Typography>
      </Container>
    );
  }

  if (!category) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <Typography color="error">Categoria nu a fost găsită</Typography>
      </Container>
    );
  }

  return (
    <Box>
      <Box
        sx={{
          backgroundColor: 'primary.main',
          color: 'white',
          py: 6,
          textAlign: 'center',
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h3" component="h1" gutterBottom>
            {category.name}
          </Typography>
          {category.description && (
            <Typography variant="h6" sx={{ opacity: 0.9 }}>
              {category.description}
            </Typography>
          )}
          {category.productCount > 0 && (
            <Typography variant="body1" sx={{ mt: 2, opacity: 0.8 }}>
              {category.productCount} produse disponibile
            </Typography>
          )}
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5">
            Produse din {category.name}
          </Typography>
          
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Sortează după</InputLabel>
            <Select
              value={sortBy}
              label="Sortează după"
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="createdAt-desc">Cele mai noi</MenuItem>
              <MenuItem value="createdAt-asc">Cele mai vechi</MenuItem>
              <MenuItem value="price-asc">Preț: Crescător</MenuItem>
              <MenuItem value="price-desc">Preț: Descrescător</MenuItem>
              <MenuItem value="name-asc">Nume: A-Z</MenuItem>
              <MenuItem value="name-desc">Nume: Z-A</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {productsLoading ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <CircularProgress />
            <Typography sx={{ mt: 2 }}>Se încarcă produsele...</Typography>
          </Box>
        ) : products.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary">
              Nu există produse în această categorie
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
                  onChange={(e, newPage) => setPage(newPage)}
                  color="primary"
                  size="large"
                />
              </Box>
            )}
          </>
        )}
      </Container>
    </Box>
  );
};

export default Category;
