const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Category = require('../models/Category');
const Material = require('../models/Material');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Quote = require('../models/Quote');

const router = express.Router();

// Seed database endpoint
router.post('/seed', async (req, res) => {
  try {
    console.log('SEED ROUTE: Seed endpoint called via API');
    console.log('SEED ROUTE: Starting database seeding process...');

    // Call the seed function
    const result = await seedDatabaseForAPI();

    console.log('SEED ROUTE: Database seeding completed successfully');
    console.log('SEED ROUTE: Result:', result);

    res.json({
      success: true,
      message: 'Database seeded successfully',
      data: result
    });
  } catch (error) {
    console.error('SEED ROUTE: Error seeding database:', error);
    console.error('SEED ROUTE: Error details:', error.message);
    console.error('SEED ROUTE: Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: error.message,
      error: error.message
    });
  }
});

// Modified seed function that doesn't exit the process
const seedDatabaseForAPI = async () => {
  try {
    console.log('SEED API: ========================================');
    console.log('SEED API: Starting database seeding process...');
    console.log('SEED API: ========================================');

    // Clear existing data
    console.log('SEED API: Clearing existing data...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Material.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    await Review.deleteMany({});
    await Quote.deleteMany({});
    console.log('SEED API: Database cleared');

    // Seed users
    console.log('SEED API: Creating users...');
    const hashedPassword = await bcrypt.hash('password123', 10);
    const users = await User.insertMany([
      {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@ritzclothing.com',
        password: hashedPassword,
        companyName: 'Ritz Clothing',
        businessType: 'Manufacturer',
        address: '123 Admin Street, Admin City, AC 12345',
        role: 'admin',
        isVerified: true
      },
      {
        firstName: 'John',
        lastName: 'Smith',
        email: 'john@company1.com',
        password: hashedPassword,
        companyName: 'Smith Enterprises',
        businessType: 'Retailer',
        address: '456 Business Ave, Business City, BC 67890',
        role: 'customer',
        isVerified: true
      },
      {
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'sarah@company2.com',
        password: hashedPassword,
        companyName: 'Johnson Corp',
        businessType: 'Distributor',
        address: '789 Commerce St, Commerce City, CC 11111',
        role: 'customer',
        isVerified: true
      },
      {
        firstName: 'Mike',
        lastName: 'Brown',
        email: 'mike@company3.com',
        password: hashedPassword,
        companyName: 'Brown Industries',
        businessType: 'Retailer',
        address: '321 Trade Blvd, Trade City, TC 22222',
        role: 'customer',
        isVerified: true
      },
      {
        firstName: 'Lisa',
        lastName: 'Davis',
        email: 'lisa@company4.com',
        password: hashedPassword,
        companyName: 'Davis Fashion',
        businessType: 'Retailer',
        address: '654 Style Street, Style City, SC 33333',
        role: 'customer',
        isVerified: true
      }
    ]);
    console.log(`SEED API: Created ${users.length} users`);

    // Seed categories
    console.log('SEED API: Creating categories...');
    const categories = await Category.insertMany([
      { name: 'T-Shirts', description: 'Comfortable cotton t-shirts for everyday wear' },
      { name: 'Polo Shirts', description: 'Professional polo shirts for business casual' },
      { name: 'Hoodies', description: 'Warm and comfortable hooded sweatshirts' },
      { name: 'Pants', description: 'Durable work and casual pants' },
      { name: 'Jackets', description: 'Protective and stylish outerwear' },
      { name: 'Uniforms', description: 'Professional uniform sets' }
    ]);
    console.log(`SEED API: Created ${categories.length} categories`);

    // Seed materials
    console.log('SEED API: Creating materials...');
    const materials = await Material.insertMany([
      { name: 'Cotton', description: '100% pure cotton fabric', type: 'Natural' },
      { name: 'Polyester', description: 'Durable synthetic fabric', type: 'Synthetic' },
      { name: 'Cotton Blend', description: '50% cotton, 50% polyester blend', type: 'Blend' },
      { name: 'Denim', description: 'Heavy cotton denim fabric', type: 'Natural' },
      { name: 'Fleece', description: 'Warm polyester fleece material', type: 'Synthetic' }
    ]);
    console.log(`SEED API: Created ${materials.length} materials`);

    // Seed products
    console.log('SEED API: Creating products...');
    const products = await Product.insertMany([
      {
        name: 'Classic Cotton T-Shirt',
        description: 'High-quality cotton t-shirt perfect for custom printing',
        price: 12.99,
        category: categories[0]._id,
        material: materials[0]._id,
        colors: ['White', 'Black', 'Navy', 'Red', 'Gray'],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        minOrder: 50,
        image: 'https://via.placeholder.com/400x400?text=Cotton+T-Shirt',
        isActive: true,
        rating: 0,
        reviews: 0
      },
      {
        name: 'Professional Polo Shirt',
        description: 'Business casual polo shirt with collar and buttons',
        price: 18.99,
        category: categories[1]._id,
        material: materials[2]._id,
        colors: ['White', 'Black', 'Navy', 'Gray', 'Green'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        minOrder: 25,
        image: 'https://via.placeholder.com/400x400?text=Polo+Shirt',
        isActive: true,
        rating: 0,
        reviews: 0
      },
      {
        name: 'Comfort Fleece Hoodie',
        description: 'Warm and comfortable hoodie with front pocket',
        price: 24.99,
        category: categories[2]._id,
        material: materials[4]._id,
        colors: ['Black', 'Gray', 'Navy', 'Maroon', 'Green'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        minOrder: 20,
        image: 'https://via.placeholder.com/400x400?text=Hoodie',
        isActive: true,
        rating: 0,
        reviews: 0
      },
      {
        name: 'Denim Work Pants',
        description: 'Durable denim pants for work and casual wear',
        price: 35.99,
        category: categories[3]._id,
        material: materials[3]._id,
        colors: ['Blue', 'Black', 'Gray'],
        sizes: ['30', '32', '34', '36', '38', '40'],
        minOrder: 15,
        image: 'https://via.placeholder.com/400x400?text=Denim+Pants',
        isActive: true,
        rating: 0,
        reviews: 0
      },
      {
        name: 'Weather Resistant Jacket',
        description: 'Lightweight jacket with weather protection',
        price: 45.99,
        category: categories[4]._id,
        material: materials[1]._id,
        colors: ['Black', 'Navy', 'Gray', 'Red'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        minOrder: 10,
        image: 'https://via.placeholder.com/400x400?text=Jacket',
        isActive: true,
        rating: 0,
        reviews: 0
      }
    ]);
    console.log(`SEED API: Created ${products.length} products`);

    // Seed orders
    console.log('SEED API: Creating orders...');
    const regularUsers = users.filter(user => user.role === 'customer');
    
    // Get current order count to generate unique order numbers
    const existingOrderCount = await Order.countDocuments();
    console.log('SEED API: Existing order count:', existingOrderCount);
    
    const orders = await Order.insertMany([
      {
        orderNumber: `ORD-${String(existingOrderCount + 1).padStart(6, '0')}`, // Manually generate order number
        userId: regularUsers[0]._id,
        items: [
          {
            productId: products[0]._id,
            productName: products[0].name,
            quantity: 100,
            unitPrice: 12.99,
            customization: {
              color: 'White',
              size: 'M',
              logo: true,
              logoPosition: 'chest'
            }
          }
        ],
        totalAmount: 1299,
        status: 'delivered',
        shippingAddress: '456 Business Ave, Business City, BC 67890',
        timeline: [
          { status: 'pending', date: new Date('2024-01-15'), notes: 'Order placed' },
          { status: 'delivered', date: new Date('2024-01-28'), notes: 'Order delivered' }
        ],
        createdAt: new Date('2024-01-15')
      },
      {
        orderNumber: `ORD-${String(existingOrderCount + 2).padStart(6, '0')}`, // Manually generate order number
        userId: regularUsers[1]._id,
        items: [
          {
            productId: products[2]._id,
            productName: products[2].name,
            quantity: 30,
            unitPrice: 24.99,
            customization: {
              color: 'Black',
              size: 'XL',
              logo: false
            }
          }
        ],
        totalAmount: 749.70,
        status: 'delivered',
        shippingAddress: '321 Trade Blvd, Trade City, TC 22222',
        timeline: [
          { status: 'pending', date: new Date('2024-01-10'), notes: 'Order placed' },
          { status: 'delivered', date: new Date('2024-01-22'), notes: 'Order delivered' }
        ],
        createdAt: new Date('2024-01-10')
      }
    ]);
    console.log(`SEED API: Created ${orders.length} orders`);
    console.log('SEED API: Order numbers created:', orders.map(o => o.orderNumber));

    // Seed reviews
    console.log('SEED API: Creating reviews...');
    const reviews = await Review.insertMany([
      {
        userId: regularUsers[0]._id,
        productId: products[0]._id,
        orderId: orders[0]._id,
        rating: 5,
        title: 'Excellent Quality T-Shirts',
        comment: 'These t-shirts are fantastic! The cotton quality is excellent and they hold up well after multiple washes. Perfect for our company uniforms.',
        qualityRating: 5,
        deliveryRating: 5,
        communicationRating: 5,
        isVerified: true,
        isPinned: true,
        adminResponse: 'Thank you for your wonderful review! We\'re thrilled that you\'re happy with the quality of our cotton t-shirts.',
        adminResponseDate: new Date('2024-01-30'),
        createdAt: new Date('2024-01-29')
      },
      {
        userId: regularUsers[1]._id,
        productId: products[2]._id,
        orderId: orders[1]._id,
        rating: 4,
        title: 'Great Hoodies, Fast Delivery',
        comment: 'The hoodies are very comfortable and warm. Great for our outdoor work crew. Delivery was faster than expected.',
        qualityRating: 4,
        deliveryRating: 5,
        communicationRating: 4,
        isVerified: true,
        isPinned: true,
        adminResponse: 'We appreciate your feedback! It\'s great to hear that our hoodies are working well for your outdoor crew.',
        adminResponseDate: new Date('2024-01-25'),
        createdAt: new Date('2024-01-24')
      },
      {
        userId: regularUsers[2]._id,
        productId: products[1]._id,
        rating: 3,
        title: 'Good Quality but Limited Color Options',
        comment: 'The polo shirts are good quality but I wish there were more color options available. The fit is nice though.',
        qualityRating: 4,
        deliveryRating: 3,
        communicationRating: 3,
        isVerified: false,
        isPinned: false,
        createdAt: new Date('2024-01-18')
      },
      {
        userId: regularUsers[3]._id,
        productId: products[3]._id,
        rating: 2,
        title: 'Sizing Issues',
        comment: 'The pants are decent quality but the sizing seems off. Ordered size 34 but they fit more like 32. Had to reorder.',
        qualityRating: 3,
        deliveryRating: 4,
        communicationRating: 2,
        isVerified: false,
        isPinned: false,
        createdAt: new Date('2024-01-12')
      }
    ]);
    console.log(`SEED API: Created ${reviews.length} reviews`);

    // Update product ratings
    console.log('SEED API: Updating product ratings...');
    for (const product of products) {
      const productReviews = reviews.filter(review =>
        review.productId.toString() === product._id.toString()
      );

      if (productReviews.length > 0) {
        const totalRating = productReviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = totalRating / productReviews.length;

        await Product.findByIdAndUpdate(product._id, {
          rating: Math.round(averageRating * 10) / 10,
          reviews: productReviews.length
        });
      }
    }

    // Seed quotes
    console.log('SEED API: Creating quotes...');
    const quotes = await Quote.insertMany([
      {
        userId: regularUsers[1]._id,
        productId: products[1]._id,
        quantity: 75,
        unitPrice: 17.99,
        totalAmount: 1349.25,
        color: 'White', // Move color to top level
        size: 'M', // Move size to top level
        customization: {
          logo: true,
          logoPosition: 'chest'
        },
        specialRequirements: 'Need embroidered logo instead of printed',
        status: 'pending',
        createdAt: new Date('2024-01-25')
      }
    ]);
    console.log(`SEED API: Created ${quotes.length} quotes`);

    // Final verification and return counts
    const finalCounts = {
      users: await User.countDocuments(),
      categories: await Category.countDocuments(),
      materials: await Material.countDocuments(),
      products: await Product.countDocuments(),
      orders: await Order.countDocuments(),
      reviews: await Review.countDocuments(),
      quotes: await Quote.countDocuments()
    };

    console.log('SEED API: Final database counts:', finalCounts);
    console.log('SEED API: ========================================');
    console.log('SEED API: Database seeding completed successfully!');
    console.log('SEED API: ========================================');

    return finalCounts;
  } catch (error) {
    console.error('SEED API: Error during seeding:', error);
    console.error('SEED API: Error stack:', error.stack);
    throw error;
  }
};

module.exports = router;