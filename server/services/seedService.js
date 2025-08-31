const Category = require('../models/Category');
const Material = require('../models/Material');
const Product = require('../models/Product');

class SeedService {
  
  static async seedCategories() {
    console.log('Starting category seeding...');
    
    const categories = [
      { name: 'T-Shirts', description: 'Comfortable and versatile t-shirts for all occasions' },
      { name: 'Polo Shirts', description: 'Professional polo shirts perfect for business casual' },
      { name: 'Hoodies', description: 'Warm and comfortable hoodies for casual wear' },
      { name: 'Jackets', description: 'Professional jackets and blazers for formal occasions' },
      { name: 'Shirts', description: 'Button-down shirts for business and casual wear' },
      { name: 'Sweatshirts', description: 'Comfortable sweatshirts for team uniforms and casual wear' }
    ];

    const seededCategories = [];
    
    for (const categoryData of categories) {
      try {
        // Check if category already exists
        let category = await Category.findOne({ name: categoryData.name });
        
        if (!category) {
          category = new Category(categoryData);
          await category.save();
          console.log(`Created category: ${category.name}`);
        } else {
          console.log(`Category already exists: ${category.name}`);
        }
        
        seededCategories.push(category);
      } catch (error) {
        console.error(`Error seeding category ${categoryData.name}:`, error.message);
        throw error;
      }
    }

    console.log(`Successfully seeded ${seededCategories.length} categories`);
    return seededCategories;
  }

  static async seedMaterials() {
    console.log('Starting material seeding...');
    
    const materials = [
      { name: 'Cotton', description: '100% natural cotton fiber', type: 'natural' },
      { name: 'Polyester', description: 'Durable synthetic polyester fabric', type: 'synthetic' },
      { name: 'Cotton Blend', description: 'Cotton mixed with other fibers for enhanced properties', type: 'blend' },
      { name: 'Wool Blend', description: 'Wool mixed with synthetic fibers', type: 'blend' },
      { name: 'Linen', description: 'Natural linen fiber for breathable comfort', type: 'natural' },
      { name: 'Bamboo', description: 'Eco-friendly bamboo fiber', type: 'natural' }
    ];

    const seededMaterials = [];
    
    for (const materialData of materials) {
      try {
        // Check if material already exists
        let material = await Material.findOne({ name: materialData.name });
        
        if (!material) {
          material = new Material(materialData);
          await material.save();
          console.log(`Created material: ${material.name}`);
        } else {
          console.log(`Material already exists: ${material.name}`);
        }
        
        seededMaterials.push(material);
      } catch (error) {
        console.error(`Error seeding material ${materialData.name}:`, error.message);
        throw error;
      }
    }

    console.log(`Successfully seeded ${seededMaterials.length} materials`);
    return seededMaterials;
  }

  static async seedProducts() {
    console.log('Starting product seeding...');
    
    // Get categories and materials first
    const categories = await Category.find();
    const materials = await Material.find();
    
    if (categories.length === 0) {
      throw new Error('No categories found. Please seed categories first.');
    }
    
    if (materials.length === 0) {
      throw new Error('No materials found. Please seed materials first.');
    }

    // Helper function to get category by name
    const getCategoryByName = (name) => categories.find(cat => cat.name === name);
    const getMaterialByName = (name) => materials.find(mat => mat.name === name);

    const products = [
      {
        name: 'Premium Cotton T-Shirt',
        description: 'High-quality cotton t-shirt perfect for corporate branding. Made from 100% premium cotton with reinforced stitching for durability.',
        price: 12.99,
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
        images: [
          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
          'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400',
          'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400'
        ],
        category: getCategoryByName('T-Shirts')?._id,
        material: getMaterialByName('Cotton')?._id,
        rating: 4.8,
        reviews: 124,
        minOrder: 50,
        colors: ['White', 'Black', 'Navy', 'Gray', 'Red'],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        weight: '180 GSM',
        care: 'Machine wash cold, tumble dry low',
        leadTime: '7-14 business days',
        origin: 'Made in India',
        certification: 'ISO 9001, OEKO-TEX'
      },
      {
        name: 'Business Polo Shirt',
        description: 'Professional polo shirt ideal for business events and corporate wear.',
        price: 18.99,
        image: 'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400',
        images: [
          'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400',
          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'
        ],
        category: getCategoryByName('Polo Shirts')?._id,
        material: getMaterialByName('Cotton')?._id,
        rating: 4.7,
        reviews: 89,
        minOrder: 25,
        colors: ['White', 'Black', 'Navy', 'Gray', 'Red', 'Royal Blue'],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        weight: '200 GSM',
        care: 'Machine wash cold, tumble dry low',
        leadTime: '7-14 business days',
        origin: 'Made in India',
        certification: 'ISO 9001'
      },
      {
        name: 'Corporate Hoodie',
        description: 'Comfortable hoodie perfect for team building events and casual corporate wear.',
        price: 29.99,
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400',
        images: [
          'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400'
        ],
        category: getCategoryByName('Hoodies')?._id,
        material: getMaterialByName('Cotton Blend')?._id,
        rating: 4.9,
        reviews: 156,
        minOrder: 20,
        colors: ['Black', 'Navy', 'Gray', 'Maroon'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        weight: '320 GSM',
        care: 'Machine wash cold, tumble dry low',
        leadTime: '10-16 business days',
        origin: 'Made in India',
        certification: 'ISO 9001'
      },
      {
        name: 'Executive Blazer',
        description: 'Professional blazer for corporate meetings and formal business occasions.',
        price: 89.99,
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        images: [
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'
        ],
        category: getCategoryByName('Jackets')?._id,
        material: getMaterialByName('Wool Blend')?._id,
        rating: 4.6,
        reviews: 67,
        minOrder: 10,
        colors: ['Black', 'Navy', 'Charcoal'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        weight: '400 GSM',
        care: 'Dry clean only',
        leadTime: '14-21 business days',
        origin: 'Made in India',
        certification: 'ISO 9001'
      },
      {
        name: 'Casual Button-Down',
        description: 'Versatile button-down shirt for various business and casual occasions.',
        price: 24.99,
        image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400',
        images: [
          'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400'
        ],
        category: getCategoryByName('Shirts')?._id,
        material: getMaterialByName('Cotton')?._id,
        rating: 4.5,
        reviews: 98,
        minOrder: 30,
        colors: ['White', 'Light Blue', 'Navy', 'Gray'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        weight: '150 GSM',
        care: 'Machine wash cold, iron on medium heat',
        leadTime: '7-14 business days',
        origin: 'Made in India',
        certification: 'ISO 9001'
      },
      {
        name: 'Team Sweatshirt',
        description: 'Comfortable sweatshirt perfect for team uniforms and group events.',
        price: 22.99,
        image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400',
        images: [
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'
        ],
        category: getCategoryByName('Sweatshirts')?._id,
        material: getMaterialByName('Cotton Blend')?._id,
        rating: 4.7,
        reviews: 112,
        minOrder: 25,
        colors: ['Black', 'Navy', 'Gray', 'Green'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        weight: '280 GSM',
        care: 'Machine wash cold, tumble dry low',
        leadTime: '7-14 business days',
        origin: 'Made in India',
        certification: 'ISO 9001'
      }
    ];

    const seededProducts = [];
    
    for (const productData of products) {
      try {
        // Check if product already exists
        let product = await Product.findOne({ name: productData.name });
        
        if (!product) {
          product = new Product(productData);
          await product.save();
          console.log(`Created product: ${product.name}`);
        } else {
          console.log(`Product already exists: ${product.name}`);
        }
        
        seededProducts.push(product);
      } catch (error) {
        console.error(`Error seeding product ${productData.name}:`, error.message);
        throw error;
      }
    }

    // Update category counts
    for (const category of categories) {
      await category.updateCount();
    }

    console.log(`Successfully seeded ${seededProducts.length} products`);
    return seededProducts;
  }
}

module.exports = SeedService;