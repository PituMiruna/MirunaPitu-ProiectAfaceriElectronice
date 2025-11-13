const User = require('../models/User');
const Product = require('../models/Product');

const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'wishlist',
        match: { isActive: true },
        select: 'name price salePrice images slug sizes isActive'
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const activeWishlist = user.wishlist.filter(item => item);

    res.json({
      success: true,
      data: {
        wishlist: activeWishlist,
        count: activeWishlist.length
      }
    });

  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching wishlist'
    });
  }
};

const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user._id;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or not available'
      });
    }

    const user = await User.findById(userId);

    const existingIndex = user.wishlist.findIndex(
      item => item.toString() === productId
    );

    if (existingIndex > -1) {
      return res.status(400).json({
        success: false,
        message: 'Product already in wishlist'
      });
    }

    user.wishlist.push(productId);
    await user.save();

    await user.populate({
      path: 'wishlist',
      select: 'name price salePrice images slug'
    });

    res.json({
      success: true,
      message: 'Product added to wishlist successfully',
      data: { wishlist: user.wishlist }
    });

  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding item to wishlist'
    });
  }
};

const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    const user = await User.findById(userId);

    const itemIndex = user.wishlist.findIndex(
      item => item.toString() === productId
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Product not found in wishlist'
      });
    }

    user.wishlist.splice(itemIndex, 1);
    await user.save();

    await user.populate({
      path: 'wishlist',
      select: 'name price salePrice images slug'
    });

    res.json({
      success: true,
      message: 'Product removed from wishlist successfully',
      data: { wishlist: user.wishlist }
    });

  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error removing item from wishlist'
    });
  }
};

const clearWishlist = async (req, res) => {
  try {
    const userId = req.user._id;

    await User.findByIdAndUpdate(userId, { wishlist: [] });

    res.json({
      success: true,
      message: 'Wishlist cleared successfully',
      data: { wishlist: [] }
    });

  } catch (error) {
    console.error('Clear wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error clearing wishlist'
    });
  }
};

const toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user._id;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    const user = await User.findById(userId);
    const existingIndex = user.wishlist.findIndex(
      item => item.toString() === productId
    );

    let message;
    if (existingIndex > -1) {
      user.wishlist.splice(existingIndex, 1);
      message = 'Product removed from wishlist';
    } else {
      const product = await Product.findById(productId);
      if (!product || !product.isActive) {
        return res.status(404).json({
          success: false,
          message: 'Product not found or not available'
        });
      }
      user.wishlist.push(productId);
      message = 'Product added to wishlist';
    }

    await user.save();
    
    const populatedUser = await User.findById(userId).populate({
      path: 'wishlist',
      select: 'name price salePrice images slug sizes',
      options: { lean: false }
    });

    res.json({
      success: true,
      message,
      data: {
        wishlist: populatedUser.wishlist,
        inWishlist: existingIndex === -1
      }
    });

  } catch (error) {
    console.error('Toggle wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error toggling wishlist'
    });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  toggleWishlist
};
