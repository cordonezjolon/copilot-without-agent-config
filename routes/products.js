const express = require('express');
const router = express.Router();
const { products, generateId } = require('../data/dummyData');

// GET /api/products - Get all products
router.get('/', (req, res) => {
  try {
    const { category, isAvailable, minPrice, maxPrice, page = 1, limit = 10 } = req.query;
    let filteredProducts = [...products];

    // Filter by category if provided
    if (category) {
      filteredProducts = filteredProducts.filter(product => 
        product.category.toLowerCase() === category.toLowerCase()
      );
    }

    // Filter by availability if provided
    if (isAvailable !== undefined) {
      const availableStatus = isAvailable === 'true';
      filteredProducts = filteredProducts.filter(product => product.isAvailable === availableStatus);
    }

    // Filter by price range if provided
    if (minPrice) {
      filteredProducts = filteredProducts.filter(product => product.price >= parseFloat(minPrice));
    }
    if (maxPrice) {
      filteredProducts = filteredProducts.filter(product => product.price <= parseFloat(maxPrice));
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedProducts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(filteredProducts.length / limit),
        totalItems: filteredProducts.length,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch products',
      message: error.message
    });
  }
});

// GET /api/products/:id - Get product by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const product = products.find(p => p.id === id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
        message: `Product with ID ${id} does not exist`
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch product',
      message: error.message
    });
  }
});

// GET /api/products/categories - Get all product categories
router.get('/meta/categories', (req, res) => {
  try {
    const categories = [...new Set(products.map(product => product.category))];
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch categories',
      message: error.message
    });
  }
});

// POST /api/products - Create new product
router.post('/', (req, res) => {
  try {
    const { name, description, price, category, stock = 0, sku } = req.body;

    // Basic validation
    if (!name || !price || !category) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        message: 'Name, price, and category are required fields'
      });
    }

    // Validate price
    if (isNaN(price) || price < 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        message: 'Price must be a valid positive number'
      });
    }

    // Check if SKU already exists (if provided)
    if (sku) {
      const existingProduct = products.find(p => p.sku === sku);
      if (existingProduct) {
        return res.status(409).json({
          success: false,
          error: 'SKU already exists',
          message: 'A product with this SKU already exists'
        });
      }
    }

    // Create new product
    const newProduct = {
      id: generateId(),
      name,
      description: description || '',
      price: parseFloat(price),
      category,
      stock: parseInt(stock) || 0,
      sku: sku || `PRD-${generateId().slice(0, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      isAvailable: parseInt(stock) > 0
    };

    products.push(newProduct);

    res.status(201).json({
      success: true,
      data: newProduct,
      message: 'Product created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create product',
      message: error.message
    });
  }
});

// PUT /api/products/:id - Update product
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category, stock, sku, isAvailable } = req.body;

    const productIndex = products.findIndex(p => p.id === id);
    if (productIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
        message: `Product with ID ${id} does not exist`
      });
    }

    // Validate price if provided
    if (price !== undefined && (isNaN(price) || price < 0)) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        message: 'Price must be a valid positive number'
      });
    }

    // Check if SKU is being changed and if it conflicts with another product
    if (sku && sku !== products[productIndex].sku) {
      const existingProduct = products.find(p => p.sku === sku && p.id !== id);
      if (existingProduct) {
        return res.status(409).json({
          success: false,
          error: 'SKU already exists',
          message: 'Another product with this SKU already exists'
        });
      }
    }

    // Update product fields
    const updatedProduct = {
      ...products[productIndex],
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(price !== undefined && { price: parseFloat(price) }),
      ...(category && { category }),
      ...(stock !== undefined && { stock: parseInt(stock) }),
      ...(sku && { sku }),
      ...(isAvailable !== undefined && { isAvailable }),
      updatedAt: new Date().toISOString()
    };

    // Auto-update availability based on stock if stock is updated
    if (stock !== undefined) {
      updatedProduct.isAvailable = parseInt(stock) > 0;
    }

    products[productIndex] = updatedProduct;

    res.json({
      success: true,
      data: updatedProduct,
      message: 'Product updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update product',
      message: error.message
    });
  }
});

// DELETE /api/products/:id - Delete product
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const productIndex = products.findIndex(p => p.id === id);

    if (productIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
        message: `Product with ID ${id} does not exist`
      });
    }

    const deletedProduct = products.splice(productIndex, 1)[0];

    res.json({
      success: true,
      data: deletedProduct,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete product',
      message: error.message
    });
  }
});

module.exports = router;