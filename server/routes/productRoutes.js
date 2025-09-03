const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Category = require('../models/Category');
const Material = require('../models/Material');

// Get products with filters
router.get('/', async (req, res) => {
  try {
    console.log('=== GET /api/products START ===');
    console.log('Query parameters:', req.query);
    console.log('Request headers:', req.headers);

    const {
      search,
      category,
      minPrice,
      maxPrice,
      materials,
      sortBy,
      page = 1,
      limit = 20
    } = req.query;

    // Build filter object
    const filter = { isActive: true };
    console.log('Initial filter:', filter);

    // Search filter
    if (search) {
      filter.$text = { $search: search };
      console.log('Added search filter:', filter);
    }

    // Category filter
    if (category) {
      console.log('Looking for category:', category);
      const categoryDoc = await Category.findOne({ name: category });
      console.log('Found category doc:', categoryDoc);
      if (categoryDoc) {
        filter.category = categoryDoc._id;
      }
    }

    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
      console.log('Added price filter:', filter.price);
    }

    // Materials filter
    if (materials) {
      const materialNames = Array.isArray(materials) ? materials : [materials];
      console.log('Looking for materials:', materialNames);
      const materialDocs = await Material.find({ name: { $in: materialNames } });
      console.log('Found material docs:', materialDocs);
      if (materialDocs.length > 0) {
        filter.material = { $in: materialDocs.map(m => m._id) };
      }
    }

    console.log('Final filter object:', JSON.stringify(filter, null, 2));

    // Build sort object
    let sort = {};
    switch (sortBy) {
      case 'price-low':
        sort.price = 1;
        break;
      case 'price-high':
        sort.price = -1;
        break;
      case 'rating':
        sort.rating = -1;
        break;
      case 'newest':
        sort.createdAt = -1;
        break;
      default:
        sort.rating = -1; // Default to popularity (rating)
    }
    console.log('Sort object:', sort);

    console.log('Executing Product.find with filter...');
    const products = await Product.find(filter)
      .populate('category', 'name')
      .populate('material', 'name')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    console.log(`Raw products from DB (count: ${products.length}):`, products.map(p => ({
      id: p._id,
      name: p.name,
      category: p.category,
      material: p.material,
      isActive: p.isActive
    })));

    const formattedProducts = products.map(product => ({
      _id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      category: product.category.name,
      rating: product.rating,
      reviews: product.reviews,
      minOrder: product.minOrder,
      material: product.material.name
    }));

    console.log(`Formatted products (count: ${formattedProducts.length}):`, formattedProducts);

    const response = {
      success: true,
      data: {
        products: formattedProducts
      }
    };

    console.log('Sending response:', JSON.stringify(response, null, 2));
    console.log('=== GET /api/products END ===');

    res.status(200).json(response);
  } catch (error) {
    console.error('=== ERROR in GET /api/products ===');
    console.error('Error details:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create new product
router.post('/', async (req, res) => {
  try {
    console.log('=== POST /api/products START ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));

    const {
      name,
      description,
      price,
      image,
      images,
      category,
      material,
      minOrder,
      colors,
      sizes,
      weight,
      care,
      leadTime,
      origin,
      certification,
      isActive,
      isFeatured
    } = req.body;

    // Validate required fields with detailed error messages
    const missingFields = [];
    if (!name || name.trim() === '') missingFields.push('name');
    if (!description || description.trim() === '') missingFields.push('description');
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0) missingFields.push('price');
    if (!image || image.trim() === '') missingFields.push('image');
    if (!category || (typeof category === 'string' && category.trim() === '')) missingFields.push('category');
    if (!material || (typeof material === 'string' && material.trim() === '')) missingFields.push('material');
    if (!minOrder || isNaN(parseInt(minOrder)) || parseInt(minOrder) <= 0) missingFields.push('minOrder');

    if (missingFields.length > 0) {
      console.log('Missing required fields validation failed');
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    // Find category and material by name or ID
    let categoryDoc, materialDoc;

    console.log('Looking up category:', category);
    if (typeof category === 'string') {
      categoryDoc = await Category.findOne({ name: category.trim() });
      console.log('Found category by name:', categoryDoc);
      if (!categoryDoc) {
        console.log('Category not found by name');
        return res.status(400).json({
          success: false,
          error: `Category '${category}' not found`
        });
      }
    } else {
      categoryDoc = await Category.findById(category);
      console.log('Found category by ID:', categoryDoc);
      if (!categoryDoc) {
        console.log('Category not found by ID');
        return res.status(400).json({
          success: false,
          error: 'Category not found'
        });
      }
    }

    console.log('Looking up material:', material);
    if (typeof material === 'string') {
      materialDoc = await Material.findOne({ name: material.trim() });
      console.log('Found material by name:', materialDoc);
      if (!materialDoc) {
        console.log('Material not found by name');
        return res.status(400).json({
          success: false,
          error: `Material '${material}' not found`
        });
      }
    } else {
      materialDoc = await Material.findById(material);
      console.log('Found material by ID:', materialDoc);
      if (!materialDoc) {
        console.log('Material not found by ID');
        return res.status(400).json({
          success: false,
          error: 'Material not found'
        });
      }
    }

    const productData = {
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      image: image.trim(),
      images: images || [],
      category: categoryDoc._id,
      material: materialDoc._id,
      minOrder: parseInt(minOrder),
      colors: colors || [],
      sizes: sizes || [],
      weight,
      care,
      leadTime,
      origin,
      certification,
      rating: 0,
      reviews: 0,
      isActive: isActive !== undefined ? isActive : true,
      isFeatured: isFeatured !== undefined ? isFeatured : false
    };

    console.log('Creating product with data:', JSON.stringify(productData, null, 2));

    const product = new Product(productData);
    await product.save();

    console.log('Product saved successfully:', product._id);

    // Update category count
    await categoryDoc.updateCount();
    console.log('Category count updated');

    const populatedProduct = await Product.findById(product._id)
      .populate('category', 'name')
      .populate('material', 'name');

    console.log('Populated product:', populatedProduct);

    const responseProduct = {
      _id: populatedProduct._id,
      name: populatedProduct.name,
      description: populatedProduct.description,
      price: populatedProduct.price,
      image: populatedProduct.image,
      images: populatedProduct.images,
      category: populatedProduct.category.name,
      material: populatedProduct.material.name,
      rating: populatedProduct.rating,
      reviews: populatedProduct.reviews,
      minOrder: populatedProduct.minOrder,
      colors: populatedProduct.colors,
      sizes: populatedProduct.sizes,
      weight: populatedProduct.weight,
      care: populatedProduct.care,
      leadTime: populatedProduct.leadTime,
      origin: populatedProduct.origin,
      certification: populatedProduct.certification,
      isActive: populatedProduct.isActive,
      isFeatured: populatedProduct.isFeatured
    };

    console.log('Sending response product:', JSON.stringify(responseProduct, null, 2));
    console.log('=== POST /api/products END ===');

    res.status(201).json({
      success: true,
      data: {
        product: responseProduct
      }
    });
  } catch (error) {
    console.error('=== ERROR in POST /api/products ===');
    console.error('Error details:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get product categories
router.get('/categories', async (req, res) => {
  try {
    console.log('=== GET /api/products/categories START ===');

    const categories = await Category.find().sort({ name: 1 });
    console.log(`Found ${categories.length} categories:`, categories);

    const formattedCategories = categories.map(category => ({
      _id: category._id,
      name: category.name,
      count: category.count
    }));

    console.log('Formatted categories:', formattedCategories);
    console.log('=== GET /api/products/categories END ===');

    res.status(200).json({
      success: true,
      data: {
        categories: formattedCategories
      }
    });
  } catch (error) {
    console.error('=== ERROR in GET /api/products/categories ===');
    console.error('Error details:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get product materials
router.get('/materials', async (req, res) => {
  try {
    console.log('=== GET /api/products/materials START ===');

    const materials = await Material.find().sort({ name: 1 });
    console.log(`Found ${materials.length} materials:`, materials);

    const formattedMaterials = materials.map(material => ({
      _id: material._id,
      name: material.name,
      description: material.description,
      type: material.type
    }));

    console.log('Formatted materials:', formattedMaterials);
    console.log('=== GET /api/products/materials END ===');

    res.status(200).json({
      success: true,
      data: {
        materials: formattedMaterials
      }
    });
  } catch (error) {
    console.error('=== ERROR in GET /api/products/materials ===');
    console.error('Error details:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get single product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`=== GET /api/products/${id} START ===`);

    const product = await Product.findById(id)
      .populate('category', 'name')
      .populate('material', 'name');

    console.log('Found product:', product);

    if (!product) {
      console.log('Product not found');
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    const formattedProduct = {
      _id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      images: product.images,
      category: product.category.name,
      rating: product.rating,
      reviews: product.reviews,
      minOrder: product.minOrder,
      material: product.material.name,
      colors: product.colors,
      sizes: product.sizes,
      weight: product.weight,
      care: product.care,
      leadTime: product.leadTime,
      origin: product.origin,
      certification: product.certification
    };

    console.log('Sending formatted product:', JSON.stringify(formattedProduct, null, 2));
    console.log(`=== GET /api/products/${id} END ===`);

    res.status(200).json({
      success: true,
      data: {
        product: formattedProduct
      }
    });
  } catch (error) {
    console.error(`=== ERROR in GET /api/products/${req.params.id} ===`);
    console.error('Error details:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update product by ID
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`=== PUT /api/products/${id} START ===`);
    console.log('Request params:', req.params);
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('Request body keys:', Object.keys(req.body));
    console.log('Request body isActive:', req.body.isActive, 'type:', typeof req.body.isActive);
    console.log('Request body isFeatured:', req.body.isFeatured, 'type:', typeof req.body.isFeatured);

    const product = await Product.findById(id);
    console.log('Found product to update:', product ? {
      _id: product._id,
      name: product.name,
      isActive: product.isActive,
      isFeatured: product.isFeatured
    } : 'NOT FOUND');

    if (!product) {
      console.log('Product not found for update');
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Destructure all fields from req.body
    const {
      name,
      description,
      price,
      image,
      images,
      category,
      material,
      minOrder,
      colors,
      sizes,
      weight,
      care,
      leadTime,
      origin,
      certification,
      isActive,
      isFeatured
    } = req.body;

    // Validate required fields if they are being updated
    const missingFields = [];
    if (name !== undefined && (!name || name.trim() === '')) missingFields.push('name');
    if (description !== undefined && (!description || description.trim() === '')) missingFields.push('description');
    if (price !== undefined && (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0)) missingFields.push('price');
    if (image !== undefined && (!image || image.trim() === '')) missingFields.push('image');
    if (category !== undefined && (!category || category.trim() === '')) missingFields.push('category');
    if (material !== undefined && (!material || material.trim() === '')) missingFields.push('material');
    if (minOrder !== undefined && (!minOrder || isNaN(parseInt(minOrder)) || parseInt(minOrder) <= 0)) missingFields.push('minOrder');

    if (missingFields.length > 0) {
      console.log('Update validation failed - missing fields:', missingFields);
      return res.status(400).json({
        success: false,
        error: `Missing or invalid required fields: ${missingFields.join(', ')}`
      });
    }

    // Handle category update
    let categoryDoc = null;
    if (category) {
      console.log('Updating category to:', category);
      if (typeof category === 'string') {
        categoryDoc = await Category.findOne({ name: category.trim() });
      } else {
        categoryDoc = await Category.findById(category);
      }
      console.log('Found category for update:', categoryDoc);
      if (!categoryDoc) {
        console.log('Category not found for update');
        return res.status(400).json({
          success: false,
          error: `Category '${category}' not found`
        });
      }
    }

    // Handle material update
    let materialDoc = null;
    if (material) {
      console.log('Updating material to:', material);
      if (typeof material === 'string') {
        materialDoc = await Material.findOne({ name: material.trim() });
      } else {
        materialDoc = await Material.findById(material);
      }
      console.log('Found material for update:', materialDoc);
      if (!materialDoc) {
        console.log('Material not found for update');
        return res.status(400).json({
          success: false,
          error: `Material '${material}' not found`
        });
      }
    }

    // Update fields
    if (name !== undefined) product.name = name.trim();
    if (description !== undefined) product.description = description.trim();
    if (price !== undefined) product.price = parseFloat(price);
    if (image !== undefined) product.image = image.trim();
    if (images !== undefined) product.images = images;
    if (categoryDoc) product.category = categoryDoc._id;
    if (materialDoc) product.material = materialDoc._id;
    if (minOrder !== undefined) product.minOrder = parseInt(minOrder);
    if (colors !== undefined) product.colors = colors;
    if (sizes !== undefined) product.sizes = sizes;
    if (weight !== undefined) product.weight = weight;
    if (care !== undefined) product.care = care;
    if (leadTime !== undefined) product.leadTime = leadTime;
    if (origin !== undefined) product.origin = origin;
    if (certification !== undefined) product.certification = certification;
    if (isActive !== undefined) product.isActive = isActive;
    if (isFeatured !== undefined) product.isFeatured = isFeatured;

    console.log('Saving updated product...');
    await product.save();
    console.log('Product updated successfully');

    const populatedProduct = await Product.findById(product._id)
      .populate('category', 'name')
      .populate('material', 'name');

    console.log('Updated populated product:', populatedProduct);

    const responseProduct = {
      _id: populatedProduct._id,
      name: populatedProduct.name,
      description: populatedProduct.description,
      price: populatedProduct.price,
      image: populatedProduct.image,
      images: populatedProduct.images,
      category: populatedProduct.category.name,
      material: populatedProduct.material.name,
      rating: populatedProduct.rating,
      reviews: populatedProduct.reviews,
      minOrder: populatedProduct.minOrder,
      colors: populatedProduct.colors,
      sizes: populatedProduct.sizes,
      weight: populatedProduct.weight,
      care: populatedProduct.care,
      leadTime: populatedProduct.leadTime,
      origin: populatedProduct.origin,
      certification: populatedProduct.certification,
      isActive: populatedProduct.isActive,
      isFeatured: populatedProduct.isFeatured
    };

    console.log('Sending updated product response:', JSON.stringify(responseProduct, null, 2));
    console.log(`=== PUT /api/products/${id} END ===`);

    res.status(200).json({
      success: true,
      data: {
        product: responseProduct
      }
    });
  } catch (error) {
    console.error(`=== ERROR in PUT /api/products/${req.params.id} ===`);
    console.error('Error details:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Delete product by ID
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`=== DELETE /api/products/${id} START ===`);

    const product = await Product.findById(id).populate('category');
    console.log('Found product to delete:', product);

    if (!product) {
      console.log('Product not found for deletion');
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    await Product.findByIdAndDelete(id);
    console.log('Product deleted successfully');

    // Update category count
    if (product.category) {
      await product.category.updateCount();
      console.log('Category count updated after deletion');
    }

    console.log(`=== DELETE /api/products/${id} END ===`);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error(`=== ERROR in DELETE /api/products/${req.params.id} ===`);
    console.error('Error details:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;