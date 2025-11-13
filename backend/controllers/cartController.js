const User = require('../models/User');
const Product = require('../models/Product');

const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'cart.product',
        select: 'name price salePrice images slug sizes isActive',
        match: { isActive: true }
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const activeCartItems = user.cart.filter(item => item.product);

    const cartSummary = activeCartItems.reduce((summary, item) => {
      const product = item.product;
      const currentPrice = product.salePrice && product.salePrice < product.price 
        ? product.salePrice 
        : product.price;
      
      const itemTotal = currentPrice * item.quantity;
      
      summary.subtotal += itemTotal;
      summary.totalItems += item.quantity;
      
      return summary;
    }, { subtotal: 0, totalItems: 0 });

    res.json({
      success: true,
      data: {
        cart: activeCartItems,
        summary: cartSummary
      }
    });

  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching cart'
    });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1, size } = req.body;
    const userId = req.user._id;

    if (!productId || !size) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and size are required'
      });
    }

    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1'
      });
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or not available'
      });
    }

    const sizeInfo = product.sizes.find(s => s.size === size);
    if (!sizeInfo) {
      return res.status(400).json({
        success: false,
        message: 'Size not available for this product'
      });
    }

    if (sizeInfo.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${sizeInfo.stock} items available in size ${size}`
      });
    }

    const user = await User.findById(userId);

    const existingItemIndex = user.cart.findIndex(
      item => item.product.toString() === productId && item.size === size
    );

    if (existingItemIndex > -1) {
      const newQuantity = user.cart[existingItemIndex].quantity + quantity;

      if (sizeInfo.stock < newQuantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${sizeInfo.stock} items available in size ${size}`
        });
      }
      
      user.cart[existingItemIndex].quantity = newQuantity;
      user.cart[existingItemIndex].addedAt = new Date();
    } else {
      user.cart.push({
        product: productId,
        quantity,
        size,
        addedAt: new Date()
      });
    }

    await user.save();

    await user.populate({
      path: 'cart.product',
      select: 'name price salePrice images slug sizes'
    });

    res.json({
      success: true,
      message: 'Item added to cart successfully',
      data: { cart: user.cart }
    });

  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding item to cart'
    });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const userId = req.user._id;

    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1'
      });
    }

    const user = await User.findById(userId);
    const cartItem = user.cart.id(itemId);

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      });
    }

    const product = await Product.findById(cartItem.product);
    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or not available'
      });
    }

    const sizeInfo = product.sizes.find(s => s.size === cartItem.size);
    if (!sizeInfo || sizeInfo.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${sizeInfo?.stock || 0} items available in size ${cartItem.size}`
      });
    }

    cartItem.quantity = quantity;
    await user.save();

    await user.populate({
      path: 'cart.product',
      select: 'name price salePrice images slug sizes'
    });

    res.json({
      success: true,
      message: 'Cart item updated successfully',
      data: { cart: user.cart }
    });

  } catch (error) {
    console.error('Update cart item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating cart item'
    });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user._id;

    const user = await User.findById(userId);
    const cartItem = user.cart.id(itemId);

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      });
    }

    user.cart.pull(itemId);
    await user.save();

    await user.populate({
      path: 'cart.product',
      select: 'name price salePrice images slug sizes'
    });

    res.json({
      success: true,
      message: 'Item removed from cart successfully',
      data: { cart: user.cart }
    });

  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error removing item from cart'
    });
  }
};

const clearCart = async (req, res) => {
  try {
    const userId = req.user._id;

    await User.findByIdAndUpdate(userId, { cart: [] });

    res.json({
      success: true,
      message: 'Cart cleared successfully',
      data: { cart: [] }
    });

  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error clearing cart'
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
};
