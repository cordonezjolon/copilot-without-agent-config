const express = require('express');
const router = express.Router();
const { orders, users, products, generateId } = require('../data/dummyData');

// GET /api/orders - Get all orders
router.get('/', (req, res) => {
  try {
    const { userId, status, page = 1, limit = 10 } = req.query;
    let filteredOrders = [...orders];

    // Filter by user ID if provided
    if (userId) {
      filteredOrders = filteredOrders.filter(order => order.userId === userId);
    }

    // Filter by status if provided
    if (status) {
      filteredOrders = filteredOrders.filter(order => 
        order.status.toLowerCase() === status.toLowerCase()
      );
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

    // Enrich orders with user and product details
    const enrichedOrders = paginatedOrders.map(order => {
      const user = users.find(u => u.id === order.userId);
      const enrichedItems = order.items.map(item => {
        const product = products.find(p => p.id === item.productId);
        return {
          ...item,
          productName: product ? product.name : 'Product not found',
          productSku: product ? product.sku : null
        };
      });

      return {
        ...order,
        userName: user ? user.name : 'User not found',
        userEmail: user ? user.email : null,
        items: enrichedItems
      };
    });

    res.json({
      success: true,
      data: enrichedOrders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(filteredOrders.length / limit),
        totalItems: filteredOrders.length,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch orders',
      message: error.message
    });
  }
});

// GET /api/orders/:id - Get order by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const order = orders.find(o => o.id === id);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
        message: `Order with ID ${id} does not exist`
      });
    }

    // Enrich order with user and product details
    const user = users.find(u => u.id === order.userId);
    const enrichedItems = order.items.map(item => {
      const product = products.find(p => p.id === item.productId);
      return {
        ...item,
        productName: product ? product.name : 'Product not found',
        productSku: product ? product.sku : null,
        productDescription: product ? product.description : null
      };
    });

    const enrichedOrder = {
      ...order,
      userName: user ? user.name : 'User not found',
      userEmail: user ? user.email : null,
      items: enrichedItems
    };

    res.json({
      success: true,
      data: enrichedOrder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch order',
      message: error.message
    });
  }
});

// GET /api/orders/user/:userId - Get orders by user ID
router.get('/user/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { status, page = 1, limit = 10 } = req.query;

    // Check if user exists
    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        message: `User with ID ${userId} does not exist`
      });
    }

    let userOrders = orders.filter(order => order.userId === userId);

    // Filter by status if provided
    if (status) {
      userOrders = userOrders.filter(order => 
        order.status.toLowerCase() === status.toLowerCase()
      );
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedOrders = userOrders.slice(startIndex, endIndex);

    // Enrich orders with product details
    const enrichedOrders = paginatedOrders.map(order => {
      const enrichedItems = order.items.map(item => {
        const product = products.find(p => p.id === item.productId);
        return {
          ...item,
          productName: product ? product.name : 'Product not found',
          productSku: product ? product.sku : null
        };
      });

      return {
        ...order,
        items: enrichedItems
      };
    });

    res.json({
      success: true,
      data: enrichedOrders,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(userOrders.length / limit),
        totalItems: userOrders.length,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user orders',
      message: error.message
    });
  }
});

// POST /api/orders - Create new order
router.post('/', (req, res) => {
  try {
    const { userId, items, shippingAddress } = req.body;

    // Basic validation
    if (!userId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        message: 'User ID and items array are required'
      });
    }

    // Check if user exists
    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        message: `User with ID ${userId} does not exist`
      });
    }

    // Validate and calculate order items
    let totalAmount = 0;
    const validatedItems = [];

    for (const item of items) {
      const { productId, quantity } = item;

      if (!productId || !quantity || quantity <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          message: 'Each item must have a valid product ID and quantity'
        });
      }

      const product = products.find(p => p.id === productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          error: 'Product not found',
          message: `Product with ID ${productId} does not exist`
        });
      }

      if (!product.isAvailable) {
        return res.status(400).json({
          success: false,
          error: 'Product unavailable',
          message: `Product ${product.name} is currently unavailable`
        });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          error: 'Insufficient stock',
          message: `Only ${product.stock} units of ${product.name} are available`
        });
      }

      const itemTotal = product.price * quantity;
      totalAmount += itemTotal;

      validatedItems.push({
        productId,
        quantity: parseInt(quantity),
        price: product.price
      });
    }

    // Create new order
    const newOrder = {
      id: generateId(),
      userId,
      items: validatedItems,
      totalAmount: Math.round(totalAmount * 100) / 100, // Round to 2 decimal places
      status: 'pending',
      shippingAddress: shippingAddress || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    orders.push(newOrder);

    // Update product stock (simulate inventory management)
    validatedItems.forEach(item => {
      const productIndex = products.findIndex(p => p.id === item.productId);
      if (productIndex !== -1) {
        products[productIndex].stock -= item.quantity;
        if (products[productIndex].stock <= 0) {
          products[productIndex].isAvailable = false;
        }
      }
    });

    res.status(201).json({
      success: true,
      data: newOrder,
      message: 'Order created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create order',
      message: error.message
    });
  }
});

// PUT /api/orders/:id - Update order status
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status, shippingAddress } = req.body;

    const orderIndex = orders.findIndex(o => o.id === id);
    if (orderIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
        message: `Order with ID ${id} does not exist`
      });
    }

    // Validate status if provided
    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (status && !validStatuses.includes(status.toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status',
        message: `Status must be one of: ${validStatuses.join(', ')}`
      });
    }

    // Update order fields
    const updatedOrder = {
      ...orders[orderIndex],
      ...(status && { status: status.toLowerCase() }),
      ...(shippingAddress && { shippingAddress }),
      updatedAt: new Date().toISOString()
    };

    orders[orderIndex] = updatedOrder;

    res.json({
      success: true,
      data: updatedOrder,
      message: 'Order updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update order',
      message: error.message
    });
  }
});

// DELETE /api/orders/:id - Cancel/Delete order
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const orderIndex = orders.findIndex(o => o.id === id);

    if (orderIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
        message: `Order with ID ${id} does not exist`
      });
    }

    const order = orders[orderIndex];

    // Only allow cancellation of pending orders
    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel order',
        message: 'Only pending orders can be cancelled'
      });
    }

    // Restore product stock
    order.items.forEach(item => {
      const productIndex = products.findIndex(p => p.id === item.productId);
      if (productIndex !== -1) {
        products[productIndex].stock += item.quantity;
        if (products[productIndex].stock > 0) {
          products[productIndex].isAvailable = true;
        }
      }
    });

    const deletedOrder = orders.splice(orderIndex, 1)[0];

    res.json({
      success: true,
      data: deletedOrder,
      message: 'Order cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to cancel order',
      message: error.message
    });
  }
});

module.exports = router;