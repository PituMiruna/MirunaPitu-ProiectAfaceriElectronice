import React, { useState, useMemo, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Helmet } from 'react-helmet-async';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Checkbox,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  Stack,
  Paper,
  Divider
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit, Delete } from '@mui/icons-material';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';

const parseSizesInput = value =>
  value
    .split(',')
    .map(part => part.trim())
    .filter(Boolean)
    .map(part => {
      const [size, stock] = part.split(':').map(item => item.trim());
      return { size, stock: Number(stock || 0) };
    })
    .filter(item => item.size);

const formatSizesInput = sizes =>
  (sizes || [])
    .map(size => `${size.size}:${size.stock}`)
    .join(', ');

const parseTagsInput = value =>
  value
    .split(',')
    .map(tag => tag.trim().toLowerCase())
    .filter(Boolean);

const AdminProducts = () => {
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editingProduct, setEditingProduct] = useState(null);

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      name: '',
      description: '',
      shortDescription: '',
      category: '',
      brand: '',
      price: '',
      salePrice: '',
      currency: 'RON',
      imageUrl: '',
      imageAlt: '',
      sizesInput: '',
      tagsInput: '',
      material: '',
      careInstructions: '',
      isFeatured: false
    }
  });

  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ['adminProducts'],
    queryFn: async () => {
      const response = await productService.getProducts({ limit: 200, sortBy: 'createdAt', sortOrder: 'desc' });
      return response.data;
    }
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: async () => {
      const response = await categoryService.getCategories(true);
      return response.data;
    }
  });

  const createMutation = useMutation({
    mutationFn: async payload => productService.createProduct(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => productService.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async id => productService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
    }
  });

  const categories = useMemo(() => categoriesData?.categories || [], [categoriesData]);
  const products = useMemo(() => productsData?.products || [], [productsData]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/');
    }
  }, [isAuthenticated, user, navigate]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  const onSubmit = values => {
    const sizes = parseSizesInput(values.sizesInput);
    const tags = parseTagsInput(values.tagsInput);
    const payload = {
      name: values.name,
      description: values.description,
      shortDescription: values.shortDescription,
      category: values.category,
      brand: values.brand,
      price: Number(values.price),
      salePrice: values.salePrice ? Number(values.salePrice) : undefined,
      currency: values.currency,
      images: values.imageUrl
        ? [
            {
              url: values.imageUrl,
              alt: values.imageAlt || values.name,
              isPrimary: true
            }
          ]
        : [],
      sizes: sizes.length ? sizes : [{ size: 'Unică', stock: 0 }],
      tags,
      material: values.material,
      careInstructions: values.careInstructions,
      isFeatured: values.isFeatured
    };

    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct._id, data: payload });
    } else {
      createMutation.mutate(payload);
    }

    reset({
      name: '',
      description: '',
      shortDescription: '',
      category: '',
      brand: '',
      price: '',
      salePrice: '',
      currency: 'RON',
      imageUrl: '',
      imageAlt: '',
      sizesInput: '',
      tagsInput: '',
      material: '',
      careInstructions: '',
      isFeatured: false
    });
    setEditingProduct(null);
  };

  const handleEdit = product => {
    setEditingProduct(product);
    setValue('name', product.name || '');
    setValue('description', product.description || '');
    setValue('shortDescription', product.shortDescription || '');
    setValue('category', product.category?._id || product.category || '');
    setValue('brand', product.brand || '');
    setValue('price', product.price || '');
    setValue('salePrice', product.salePrice || '');
    setValue('currency', product.currency || 'RON');
    setValue('imageUrl', product.images?.[0]?.url || '');
    setValue('imageAlt', product.images?.[0]?.alt || '');
    setValue('sizesInput', formatSizesInput(product.sizes));
    setValue('tagsInput', (product.tags || []).join(', '));
    setValue('material', product.material || '');
    setValue('careInstructions', product.careInstructions || '');
    setValue('isFeatured', Boolean(product.isFeatured));
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    reset({
      name: '',
      description: '',
      shortDescription: '',
      category: '',
      brand: '',
      price: '',
      salePrice: '',
      currency: 'RON',
      imageUrl: '',
      imageAlt: '',
      sizesInput: '',
      tagsInput: '',
      material: '',
      careInstructions: '',
      isFeatured: false
    });
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Helmet>
        <title>Administrare Produse - Miruna's Fashion</title>
        <meta name="description" content="Administrează produsele Miruna's Fashion: adaugă, editează și șterge articole din catalog." />
      </Helmet>

      <Typography variant="h4" gutterBottom>
        Administrare Produse
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {editingProduct ? 'Editează Produs' : 'Adaugă Produs'}
              </Typography>
              <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField label="Nume" InputLabelProps={{ shrink: true }} {...register('name', { required: true })} />
                <TextField label="Descriere" multiline rows={3} InputLabelProps={{ shrink: true }} {...register('description', { required: true })} />
                <TextField label="Descriere scurtă" multiline rows={2} InputLabelProps={{ shrink: true }} {...register('shortDescription')} />
                <FormControl fullWidth>
                  <InputLabel id="category-label">Categorie</InputLabel>
                  <Select labelId="category-label" label="Categorie" {...register('category', { required: true })} value={watch('category')}>
                    {categories.map(category => (
                      <MenuItem key={category._id} value={category._id}>
                        {category.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField label="Brand" InputLabelProps={{ shrink: true }} {...register('brand')} />
                <Stack direction="row" spacing={2}>
                  <TextField label="Preț" type="number" fullWidth InputLabelProps={{ shrink: true }} {...register('price', { required: true })} />
                  <TextField label="Preț redus" type="number" fullWidth InputLabelProps={{ shrink: true }} {...register('salePrice')} />
                </Stack>
                <TextField label="Monedă" InputLabelProps={{ shrink: true }} {...register('currency')} />
                <TextField label="URL Imagine principală" InputLabelProps={{ shrink: true }} {...register('imageUrl', { required: true })} />
                <TextField label="Descriere imagine" InputLabelProps={{ shrink: true }} {...register('imageAlt')} />
                <TextField label="Mărimi (ex: S:10, M:15)" InputLabelProps={{ shrink: true }} {...register('sizesInput')} />
                <TextField label="Etichete (ex: elegant, vara)" InputLabelProps={{ shrink: true }} {...register('tagsInput')} />
                <TextField label="Material" InputLabelProps={{ shrink: true }} {...register('material')} />
                <TextField label="Instrucțiuni de îngrijire" multiline rows={2} InputLabelProps={{ shrink: true }} {...register('careInstructions')} />
                <FormControlLabel control={<Checkbox checked={watch('isFeatured')} {...register('isFeatured')} />} label="Produs recomandat" />
                <Stack direction="row" spacing={2}>
                  <Button type="submit" variant="contained" fullWidth disabled={createMutation.isLoading || updateMutation.isLoading}>
                    {editingProduct ? 'Salvează' : 'Adaugă'}
                  </Button>
                  {editingProduct && (
                    <Button variant="outlined" fullWidth onClick={handleCancelEdit}>
                      Renunță
                    </Button>
                  )}
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Produse existente
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nume</TableCell>
                  <TableCell>Categorie</TableCell>
                  <TableCell>Preț</TableCell>
                  <TableCell>Stoc total</TableCell>
                  <TableCell align="right">Acțiuni</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!productsLoading &&
                  products.map(product => (
                    <TableRow key={product._id}>
                      <TableCell>{product.name}</TableCell>
                      <TableCell>{product.category?.name || '-'}</TableCell>
                      <TableCell>{product.currentPrice || product.price} {product.currency}</TableCell>
                      <TableCell>{product.sizes?.reduce((total, size) => total + size.stock, 0) || 0}</TableCell>
                      <TableCell align="right">
                        <IconButton color="primary" onClick={() => handleEdit(product)}>
                          <Edit />
                        </IconButton>
                        <IconButton color="error" onClick={() => deleteMutation.mutate(product._id)}>
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default AdminProducts;

