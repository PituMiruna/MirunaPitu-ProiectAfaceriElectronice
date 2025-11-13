const Product = require('../models/Product');
const Category = require('../models/Category');

const generateSlug = name =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      minPrice,
      maxPrice,
      sizes,
      colors,
      brand,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      featured,
      onSale
    } = req.query;

    const filter = { isActive: true };

    if (category) {
      filter.category = category;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    if (sizes) {
      const sizeArray = sizes.split(',');
      filter['sizes.size'] = { $in: sizeArray };
    }

    if (colors) {
      const colorArray = colors.split(',');
      filter['colors.name'] = { $in: colorArray };
    }

    if (brand) {
      filter.brand = new RegExp(brand, 'i');
    }

    if (search) {
      filter.$text = { $search: search };
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    if (onSale === 'true') {
      filter.isOnSale = true;
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Product.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalProducts: total,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching products'
    });
  }
};

const getProduct = async (req, res) => {
  try {
    const { slug } = req.params;

    const product = await Product.findOne({ slug, isActive: true })
      .populate('category', 'name slug description');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await Product.findByIdAndUpdate(product._id, { $inc: { views: 1 } });

    res.json({
      success: true,
      data: { product }
    });

  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching product'
    });
  }
};

const createProduct = async (req, res) => {
  try {
    const productData = req.body;

    const requiredFields = ['name', 'description', 'category', 'price'];
    for (const field of requiredFields) {
      if (!productData[field]) {
        return res.status(400).json({
          success: false,
          message: `${field} is required`
        });
      }
    }

    const category = await Category.findById(productData.category);
    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category'
      });
    }

    if (!productData.slug && productData.name) {
      productData.slug = generateSlug(productData.name);
    }

    if (productData.salePrice === '' || productData.salePrice === null) {
      delete productData.salePrice;
    }

    if (typeof productData.tags === 'string') {
      productData.tags = productData.tags
        .split(',')
        .map(tag => tag.trim().toLowerCase())
        .filter(Boolean);
    }

    if (typeof productData.sizes === 'string') {
      productData.sizes = productData.sizes
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
        .map(entry => {
          const [size, stock] = entry.split(':').map(part => part.trim());
          return { size, stock: Number(stock || 0) };
        })
        .filter(entry => entry.size);
    }

    const product = new Product(productData);
    await product.save();

    await product.populate('category', 'name slug');

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product }
    });

  } catch (error) {
    console.error('Create product error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Product with this slug already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error creating product'
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (updateData.category) {
      const category = await Category.findById(updateData.category);
      if (!category) {
        return res.status(400).json({
          success: false,
          message: 'Invalid category'
        });
      }
    }

    if (updateData.name && !updateData.slug) {
      updateData.slug = generateSlug(updateData.name);
    }

    if (updateData.salePrice === '' || updateData.salePrice === null) {
      updateData.salePrice = undefined;
    }

    if (typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags
        .split(',')
        .map(tag => tag.trim().toLowerCase())
        .filter(Boolean);
    }

    if (typeof updateData.sizes === 'string') {
      updateData.sizes = updateData.sizes
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
        .map(entry => {
          const [size, stock] = entry.split(':').map(part => part.trim());
          return { size, stock: Number(stock || 0) };
        })
        .filter(entry => entry.size);
    }

    const product = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: { product }
    });

  } catch (error) {
    console.error('Update product error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Product with this slug already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error updating product'
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });

  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting product'
    });
  }
};

const getRelatedProducts = async (req, res) => {
  try {
    const { slug } = req.params;
    const { limit = 4 } = req.query;

    const product = await Product.findOne({ slug, isActive: true });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const relatedProducts = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      isActive: true
    })
    .populate('category', 'name slug')
    .limit(parseInt(limit))
    .sort({ views: -1 });

    res.json({
      success: true,
      data: { products: relatedProducts }
    });

  } catch (error) {
    console.error('Get related products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching related products'
    });
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getRelatedProducts
};
