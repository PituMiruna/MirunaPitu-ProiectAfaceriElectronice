const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, billingAddress, paymentMethod, notes } = req.body;
    const userId = req.user._id;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Coșul este gol'
      });
    }

    if (!shippingAddress) {
      return res.status(400).json({
        success: false,
        message: 'Adresa de livrare este obligatorie'
      });
    }

    if (!paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Metoda de plată este obligatorie'
      });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      
      if (!product || !product.isActive) {
        return res.status(404).json({
          success: false,
          message: `Produsul ${item.name} nu mai este disponibil`
        });
      }

      const sizeInfo = product.sizes.find(s => s.size === item.size);
      if (!sizeInfo) {
        return res.status(400).json({
          success: false,
          message: `Mărimea ${item.size} nu este disponibilă pentru ${product.name}`
        });
      }

      if (sizeInfo.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Doar ${sizeInfo.stock} bucăți disponibile pentru ${product.name} în mărimea ${item.size}`
        });
      }

      const itemPrice = product.salePrice && product.salePrice < product.price 
        ? product.salePrice 
        : product.price;

      orderItems.push({
        product: product._id,
        name: product.name,
        price: itemPrice,
        quantity: item.quantity,
        size: item.size,
        color: item.color || null,
        image: product.primaryImage?.url || product.images[0]?.url || null
      });

      subtotal += itemPrice * item.quantity;
    }

    const tax = 0;
    const shipping = subtotal > 200 ? 0 : 20;
    const total = subtotal + tax + shipping;

    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    const lastOrder = await Order.findOne({
      orderNumber: new RegExp(`^MF${year}${month}${day}`)
    }).sort({ orderNumber: -1 });
    
    let sequence = 1;
    if (lastOrder) {
      const lastSequence = parseInt(lastOrder.orderNumber.slice(-4));
      sequence = lastSequence + 1;
    }
    
    const orderNumber = `MF${year}${month}${day}${String(sequence).padStart(4, '0')}`;

    const order = await Order.create({
      orderNumber,
      user: userId,
      items: orderItems,
      subtotal,
      tax,
      shipping,
      total,
      currency: 'RON',
      paymentMethod,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      notes,
      status: 'pending',
      paymentStatus: paymentMethod === 'cash_on_delivery' ? 'pending' : 'paid'
    });

    for (const item of items) {
      const product = await Product.findById(item.productId);
      const sizeIndex = product.sizes.findIndex(s => s.size === item.size);
      
      if (sizeIndex > -1) {
        product.sizes[sizeIndex].stock -= item.quantity;
        await product.save();
      }
    }

    await User.findByIdAndUpdate(userId, { cart: [] });

    await order.populate('user', 'firstName lastName email');

    res.status(201).json({
      success: true,
      message: 'Comanda a fost plasată cu succes!',
      data: { order }
    });

  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Eroare la procesarea comenzii'
    });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [orders, total] = await Promise.all([
      Order.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('items.product', 'name slug images'),
      Order.countDocuments({ user: userId })
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalOrders: total,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Eroare la încărcarea comenzilor'
    });
  }
};

const getOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user._id;

    const order = await Order.findOne({
      _id: orderId,
      user: userId
    }).populate('items.product', 'name slug images');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Comanda nu a fost găsită'
      });
    }

    res.json({
      success: true,
      data: { order }
    });

  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Eroare la încărcarea comenzii'
    });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user._id;

    const order = await Order.findOne({
      _id: orderId,
      user: userId
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Comanda nu a fost găsită'
      });
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Această comandă nu poate fi anulată'
      });
    }

    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        const sizeIndex = product.sizes.findIndex(s => s.size === item.size);
        if (sizeIndex > -1) {
          product.sizes[sizeIndex].stock += item.quantity;
          await product.save();
        }
      }
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date();
    await order.save();

    res.json({
      success: true,
      message: 'Comanda a fost anulată',
      data: { order }
    });

  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Eroare la anularea comenzii'
    });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    const filter = {};
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('user', 'firstName lastName email')
        .populate('items.product', 'name slug'),
      Order.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalOrders: total
        }
      }
    });

  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Eroare la încărcarea comenzilor'
    });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, trackingNumber } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Comanda nu a fost găsită'
      });
    }

    if (status) order.status = status;
    if (trackingNumber) order.trackingNumber = trackingNumber;

    if (status === 'delivered') {
      order.deliveredAt = new Date();
    }

    await order.save();

    res.json({
      success: true,
      message: 'Status comandă actualizat',
      data: { order }
    });

  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Eroare la actualizarea comenzii'
    });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrder,
  cancelOrder,
  getAllOrders,
  updateOrderStatus
};
