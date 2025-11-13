import React from 'react';
import { Helmet } from 'react-helmet-async';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Chip,
} from '@mui/material';
import { Link } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import { useCategoryHierarchy } from '../hooks/useCategories';

const Home = () => {
  const { data: featuredProductsData, isLoading: featuredLoading } = useProducts({
    featured: 'true',
    limit: 8,
  });

  const { data: categoriesData, isLoading: categoriesLoading } = useCategoryHierarchy();

  const featuredProducts = featuredProductsData?.data?.products || [];
  const categories = categoriesData?.data?.categories || [];

  return (
    <Box>
      <Helmet>
        <title>Miruna's Fashion - Modă & Stil</title>
        <meta name="description" content="Descoperă cele mai noi tendințe în modă și stiluri atemporale la Miruna's Fashion. Colecții exclusive de îmbrăcăminte." />
      </Helmet>

      <Box
        sx={{
          backgroundColor: '#e96899',
          color: 'white',
          py: 8,
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h2" component="h1" gutterBottom>
            Bine ai venit la Miruna's Fashion
          </Typography>
          <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
            Descoperă cele mai noi tendințe și stiluri atemporale
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            size="large"
            component={Link}
            to="/products"
            sx={{ px: 4, py: 1.5 }}
          >
            Cumpără Acum
          </Button>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" component="h2" textAlign="center" gutterBottom>
          Cumpără după Categorie
        </Typography>
        <Typography
          variant="body1"
          textAlign="center"
          color="text.secondary"
          sx={{ mb: 4 }}
        >
          Explorează colecțiile noastre selectate
        </Typography>

        {categoriesLoading ? (
          <Typography textAlign="center">Se încarcă categoriile...</Typography>
        ) : (
          <Grid container spacing={3}>
            {categories.slice(0, 6).map((category) => (
              <Grid item xs={12} sm={6} md={4} key={category._id}>
                <Card
                  component={Link}
                  to={`/category/${category.slug}`}
                  sx={{
                    textDecoration: 'none',
                    height: '100%',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                    },
                  }}
                >
                  <CardMedia
                    component="img"
                    height="200"
                    image={category.image || '/placeholder-category.jpg'}
                    alt={category.name}
                    sx={{ objectFit: 'cover' }}
                  />
                  <CardContent>
                    <Typography variant="h6" component="h3">
                      {category.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {category.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      <Box sx={{ backgroundColor: 'background.default', py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" component="h2" textAlign="center" gutterBottom>
            Produse Recomandate
          </Typography>
          <Typography
            variant="body1"
            textAlign="center"
            color="text.secondary"
            sx={{ mb: 4 }}
          >
            Articole selectate special pentru tine
          </Typography>

          {featuredLoading ? (
            <Typography textAlign="center">Se încarcă produsele...</Typography>
          ) : (
            <Grid container spacing={3}>
              {featuredProducts.map((product) => (
                <Grid item xs={12} sm={6} md={3} key={product._id}>
                  <Card
                    component={Link}
                    to={`/products/${product.slug}`}
                    sx={{
                      textDecoration: 'none',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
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
                      <Typography variant="h6" component="h3" gutterBottom>
                        {product.name}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 2 }}
                      >
                        {product.shortDescription}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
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
                      {product.isOnSale && (
                        <Chip
                          label={`-${product.discountPercentage}%`}
                          color="secondary"
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          <Box sx={{ textAlign: 'center', mt: 4 }}>
            <Button
              variant="outlined"
              component={Link}
              to="/products"
              size="large"
            >
              Vezi Toate Produsele
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
