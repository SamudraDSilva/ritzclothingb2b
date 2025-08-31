const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Material = require('../models/Material');
const { authenticateToken, requireAdmin } = require('./middleware/auth');

const router = express.Router();

// Get all products with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.material) filter.material = req.query.material;
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const products = await Product.find(filter)
      .populate('category', 'name')
      .populate('material', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments(filter);

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name')
      .populate('material', 'name');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      data: { product }
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message
    });
  }
});

// Get default colors and sizes
router.get('/defaults/options', async (req, res) => {
  try {
    const defaultColors = [
      'White',
      'Black',
      'Navy',
      'Gray',
      'Red',
      'Blue',
      'Green',
      'Yellow',
      'Orange',
      'Purple',
      'Pink',
      'Brown',
      'Beige',
      'Maroon',
      'Royal Blue',
      'Forest Green',
      'Burgundy',
      'Charcoal',
      'Light Gray',
      'Dark Gray'
    ];

    const defaultSizes = [
      'XS',
      'S',
      'M',
      'L',
      'XL',
      'XXL',
      'XXXL',
      '28',
      '30',
      '32',
      '34',
      '36',
      '38',
      '40',
      '42',
      '44'
    ];

    res.json({
      success: true,
      data: {
        colors: defaultColors,
        sizes: defaultSizes
      }
    });
  } catch (error) {
    console.error('Error fetching default options:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch default options',
      error: error.message
    });
  }
});

// Create new product
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      image,
      images,
      category,
      material,
      colors,
      sizes,
      minOrder,
      weight,
      care,
      leadTime,
      origin,
      certification
    } = req.body;

    // Validate required fields
    if (!name || !description || !price || !image || !category || !material || !minOrder) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, description, price, image, category, material, minOrder'
      });
    }

    const product = new Product({
      name,
      description,
      price,
      image,
      images: images || [image],
      category,
      material,
      colors: colors || ['White', 'Black'],
      sizes: sizes || ['S', 'M', 'L', 'XL'],
      minOrder,
      weight,
      care,
      leadTime,
      origin,
      certification,
      rating: 0,
      reviews: 0,
      isActive: true
    });

    await product.save();

    // Populate the response
    await product.populate('category', 'name');
    await product.populate('material', 'name');

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product }
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message
    });
  }
});

// Update product
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      image,
      images,
      category,
      material,
      colors,
      sizes,
      minOrder,
      weight,
      care,
      leadTime,
      origin,
      certification,
      isActive
    } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Update fields
    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (image !== undefined) product.image = image;
    if (images !== undefined) product.images = images;
    if (category !== undefined) product.category = category;
    if (material !== undefined) product.material = material;
    if (colors !== undefined) product.colors = colors;
    if (sizes !== undefined) product.sizes = sizes;
    if (minOrder !== undefined) product.minOrder = minOrder;
    if (weight !== undefined) product.weight = weight;
    if (care !== undefined) product.care = care;
    if (leadTime !== undefined) product.leadTime = leadTime;
    if (origin !== undefined) product.origin = origin;
    if (certification !== undefined) product.certification = certification;
    if (isActive !== undefined) product.isActive = isActive;

    await product.save();

    // Populate the response
    await product.populate('category', 'name');
    await product.populate('material', 'name');

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: { product }
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message
    });
  }
});

// Delete product
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
      error: error.message
    });
  }
});

// Get categories
router.get('/meta/categories', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
});

// Get materials
router.get('/meta/materials', async (req, res) => {
  try {
    const materials = await Material.find({ isActive: true }).sort({ name: 1 });
    res.json({
      success: true,
      data: { materials }
    });
  } catch (error) {
    console.error('Error fetching materials:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch materials',
      error: error.message
    });
  }
});

module.exports = router;