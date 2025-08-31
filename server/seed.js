const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

const User = require('./models/User');
const Category = require('./models/Category');
const Material = require('./models/Material');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Review = require('./models/Review');
const Quote = require('./models/Quote');

const connectDB = async () => {
  try {
    console.log('SEED: Attempting to connect to MongoDB...');
    console.log('SEED: MongoDB URI:', process.env.MONGODB_URI || 'mongodb://localhost:27017/RitzB2BCommerce');
    
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/RitzB2BCommerce');
    console.log('SEED: MongoDB Connected successfully for seeding');
    
    // Test the connection
    const dbState = mongoose.connection.readyState;
    console.log('SEED: Database connection state:', dbState); // 1 = connected
    
    return true;
  } catch (error) {
    console.error('SEED: Database connection failed:', error);
    console.error('SEED: Error details:', error.message);
    throw error;
  }
};

const clearDatabase = async () => {
  try {
    console.log('SEED: Starting database cleanup...');
    
    // Check if collections exist before clearing
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('SEED: Found collections:', collections.map(c => c.name));
    
    const deleteResults = {};
    deleteResults.users = await User.deleteMany({});
    deleteResults.categories = await Category.deleteMany({});
    deleteResults.materials = await Material.deleteMany({});
    deleteResults.products = await Product.deleteMany({});
    deleteResults.orders = await Order.deleteMany({});
    deleteResults.reviews = await Review.deleteMany({});
    deleteResults.quotes = await Quote.deleteMany({});
    
    console.log('SEED: Delete results:', deleteResults);
    console.log('SEED: Database cleared successfully');
    return true;
  } catch (error) {
    console.error('SEED: Error clearing database:', error);
    console.error('SEED: Error details:', error.message);
    throw error;
  }
};

const seedUsers = async () => {
  try {
    console.log('SEED: Starting user seeding...');

    const hashedPassword = await bcrypt.hash('password123', 10);
    console.log('SEED: Password hashed successfully');

    const users = [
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
    ];

    console.log('SEED: About to insert', users.length, 'users');
    const createdUsers = await User.insertMany(users);
    console.log('SEED: Users created successfully. Count:', createdUsers.length);
    console.log('SEED: Created user IDs:', createdUsers.map(u => ({ id: u._id, email: u.email })));
    
    // Verify users were actually saved
    const userCount = await User.countDocuments();
    console.log('SEED: Total users in database after seeding:', userCount);
    
    return createdUsers;
  } catch (error) {
    console.error('SEED: Error seeding users:', error);
    console.error('SEED: Error details:', error.message);
    throw error;
  }
};

const seedCategories = async () => {
  try {
    console.log('SEED: Starting category seeding...');

    const categories = [
      { name: 'T-Shirts', description: 'Comfortable cotton t-shirts for everyday wear' },
      { name: 'Polo Shirts', description: 'Professional polo shirts for business casual' },
      { name: 'Hoodies', description: 'Warm and comfortable hooded sweatshirts' },
      { name: 'Pants', description: 'Durable work and casual pants' },
      { name: 'Jackets', description: 'Protective and stylish outerwear' },
      { name: 'Uniforms', description: 'Professional uniform sets' }
    ];

    console.log('SEED: About to insert', categories.length, 'categories');
    const createdCategories = await Category.insertMany(categories);
    console.log('SEED: Categories created successfully. Count:', createdCategories.length);
    
    // Verify categories were actually saved
    const categoryCount = await Category.countDocuments();
    console.log('SEED: Total categories in database after seeding:', categoryCount);
    
    return createdCategories;
  } catch (error) {
    console.error('SEED: Error seeding categories:', error);
    console.error('SEED: Error details:', error.message);
    throw error;
  }
};

const seedMaterials = async () => {
  try {
    console.log('SEED: Starting material seeding...');

    const materials = [
      { name: 'Cotton', description: '100% pure cotton fabric', type: 'Natural' },
      { name: 'Polyester', description: 'Durable synthetic fabric', type: 'Synthetic' },
      { name: 'Cotton Blend', description: '50% cotton, 50% polyester blend', type: 'Blend' },
      { name: 'Denim', description: 'Heavy cotton denim fabric', type: 'Natural' },
      { name: 'Fleece', description: 'Warm polyester fleece material', type: 'Synthetic' }
    ];

    console.log('SEED: About to insert', materials.length, 'materials');
    const createdMaterials = await Material.insertMany(materials);
    console.log('SEED: Materials created successfully. Count:', createdMaterials.length);
    
    // Verify materials were actually saved
    const materialCount = await Material.countDocuments();
    console.log('SEED: Total materials in database after seeding:', materialCount);
    
    return createdMaterials;
  } catch (error) {
    console.error('SEED: Error seeding materials:', error);
    console.error('SEED: Error details:', error.message);
    throw error;
  }
};

const seedProducts = async (categories, materials) => {
  try {
    console.log('SEED: Starting product seeding...');
    console.log('SEED: Using categories:', categories.map(c => ({ id: c._id, name: c.name })));
    console.log('SEED: Using materials:', materials.map(m => ({ id: m._id, name: m.name })));

    const products = [
      {
        name: 'Classic Cotton T-Shirt',
        description: 'High-quality cotton t-shirt perfect for custom printing',
        price: 12.99,
        category: categories[0]._id, // T-Shirts
        material: materials[0]._id, // Cotton
        colors: ['White', 'Black', 'Navy', 'Red', 'Gray'],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        minOrder: 50,
        image: 'https://via.placeholder.com/400x400?text=Cotton+T-Shirt',
        isActive: true,
        rating: 4.5,
        reviews: 0
      },
      {
        name: 'Professional Polo Shirt',
        description: 'Business casual polo shirt with collar and buttons',
        price: 18.99,
        category: categories[1]._id, // Polo Shirts
        material: materials[2]._id, // Cotton Blend
        colors: ['White', 'Black', 'Navy', 'Gray', 'Green'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        minOrder: 25,
        image: 'https://via.placeholder.com/400x400?text=Polo+Shirt',
        isActive: true,
        rating: 4.3,
        reviews: 0
      },
      {
        name: 'Comfort Fleece Hoodie',
        description: 'Warm and comfortable hoodie with front pocket',
        price: 24.99,
        category: categories[2]._id, // Hoodies
        material: materials[4]._id, // Fleece
        colors: ['Black', 'Gray', 'Navy', 'Maroon', 'Green'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        minOrder: 20,
        image: 'https://via.placeholder.com/400x400?text=Hoodie',
        isActive: true,
        rating: 4.7,
        reviews: 0
      },
      {
        name: 'Denim Work Pants',
        description: 'Durable denim pants for work and casual wear',
        price: 35.99,
        category: categories[3]._id, // Pants
        material: materials[3]._id, // Denim
        colors: ['Blue', 'Black', 'Gray'],
        sizes: ['30', '32', '34', '36', '38', '40'],
        minOrder: 15,
        image: 'https://via.placeholder.com/400x400?text=Denim+Pants',
        isActive: true,
        rating: 4.2,
        reviews: 0
      },
      {
        name: 'Weather Resistant Jacket',
        description: 'Lightweight jacket with weather protection',
        price: 45.99,
        category: categories[4]._id, // Jackets
        material: materials[1]._id, // Polyester
        colors: ['Black', 'Navy', 'Gray', 'Red'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        minOrder: 10,
        image: 'https://via.placeholder.com/400x400?text=Jacket',
        isActive: true,
        rating: 4.4,
        reviews: 0
      }
    ];

    console.log('SEED: About to insert', products.length, 'products');
    const createdProducts = await Product.insertMany(products);
    console.log('SEED: Products created successfully. Count:', createdProducts.length);
    console.log('SEED: Created product IDs:', createdProducts.map(p => ({ id: p._id, name: p.name })));
    
    // Verify products were actually saved
    const productCount = await Product.countDocuments();
    console.log('SEED: Total products in database after seeding:', productCount);
    
    return createdProducts;
  } catch (error) {
    console.error('SEED: Error seeding products:', error);
    console.error('SEED: Error details:', error.message);
    throw error;
  }
};

const seedOrders = async (users, products) => {
  try {
    console.log('SEED: Starting order seeding...');

    const regularUsers = users.filter(user => user.role === 'customer');
    console.log('SEED: Found', regularUsers.length, 'regular users for orders');

    // Get current order count to generate unique order numbers
    const existingOrderCount = await Order.countDocuments();
    console.log('SEED: Existing order count:', existingOrderCount);

    const orders = [
      {
        orderNumber: `ORD-${String(existingOrderCount + 1).padStart(6, '0')}`, // Manually generate order number
        userId: regularUsers[0]._id, // John Smith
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
          { status: 'confirmed', date: new Date('2024-01-16'), notes: 'Order confirmed' },
          { status: 'processing', date: new Date('2024-01-18'), notes: 'Production started' },
          { status: 'shipped', date: new Date('2024-01-25'), notes: 'Order shipped' },
          { status: 'delivered', date: new Date('2024-01-28'), notes: 'Order delivered' }
        ],
        createdAt: new Date('2024-01-15')
      },
      {
        orderNumber: `ORD-${String(existingOrderCount + 2).padStart(6, '0')}`, // Manually generate order number
        userId: regularUsers[1]._id, // Sarah Johnson
        items: [
          {
            productId: products[1]._id,
            productName: products[1].name,
            quantity: 50,
            unitPrice: 18.99,
            customization: {
              color: 'Navy',
              size: 'L',
              logo: true,
              logoPosition: 'chest'
            }
          }
        ],
        totalAmount: 949.50,
        status: 'processing',
        shippingAddress: '789 Commerce St, Commerce City, CC 11111',
        timeline: [
          { status: 'pending', date: new Date('2024-01-20'), notes: 'Order placed' },
          { status: 'confirmed', date: new Date('2024-01-21'), notes: 'Order confirmed' },
          { status: 'processing', date: new Date('2024-01-23'), notes: 'Production in progress' }
        ],
        createdAt: new Date('2024-01-20')
      },
      {
        orderNumber: `ORD-${String(existingOrderCount + 3).padStart(6, '0')}`, // Manually generate order number
        userId: regularUsers[2]._id, // Mike Brown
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
          { status: 'confirmed', date: new Date('2024-01-11'), notes: 'Order confirmed' },
          { status: 'processing', date: new Date('2024-01-13'), notes: 'Production started' },
          { status: 'shipped', date: new Date('2024-01-18'), notes: 'Order shipped' },
          { status: 'delivered', date: new Date('2024-01-22'), notes: 'Order delivered' }
        ],
        createdAt: new Date('2024-01-10')
      }
    ];

    console.log('SEED: About to insert', orders.length, 'orders');
    console.log('SEED: Order numbers being created:', orders.map(o => o.orderNumber));

    const createdOrders = await Order.insertMany(orders);
    console.log('SEED: Orders created successfully. Count:', createdOrders.length);

    // Verify orders were actually saved
    const orderCount = await Order.countDocuments();
    console.log('SEED: Total orders in database after seeding:', orderCount);

    return createdOrders;
  } catch (error) {
    console.error('SEED: Error seeding orders:', error);
    console.error('SEED: Error details:', error.message);
    throw error;
  }
};

const seedReviews = async (users, products, orders) => {
  try {
    console.log('SEED: Starting review seeding...');

    const regularUsers = users.filter(user => user.role === 'customer');
    console.log('SEED: Found', regularUsers.length, 'regular users for reviews');

    const reviews = [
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
        userId: regularUsers[2]._id,
        productId: products[2]._id,
        orderId: orders[2]._id,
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
        userId: regularUsers[3]._id,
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
        userId: regularUsers[1]._id,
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
      },
      {
        userId: regularUsers[0]._id,
        productId: products[4]._id,
        rating: 4,
        title: 'Good Value for Money',
        comment: 'These jackets provide good weather protection and the price is reasonable. Would recommend for light outdoor work.',
        qualityRating: 4,
        deliveryRating: 4,
        communicationRating: 4,
        isVerified: false,
        isPinned: false,
        adminResponse: 'Thank you for the recommendation! We\'re glad our jackets are meeting your outdoor work needs.',
        adminResponseDate: new Date('2024-01-08'),
        createdAt: new Date('2024-01-05')
      }
    ];

    console.log('SEED: About to insert', reviews.length, 'reviews');
    const createdReviews = await Review.insertMany(reviews);
    console.log('SEED: Reviews created successfully. Count:', createdReviews.length);

    // Update product ratings based on reviews
    console.log('SEED: Updating product ratings based on reviews...');
    for (const product of products) {
      const productReviews = createdReviews.filter(review =>
        review.productId.toString() === product._id.toString()
      );

      if (productReviews.length > 0) {
        const totalRating = productReviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = totalRating / productReviews.length;

        await Product.findByIdAndUpdate(product._id, {
          rating: Math.round(averageRating * 10) / 10,
          reviews: productReviews.length
        });
        
        console.log('SEED: Updated product', product.name, 'rating to', averageRating, 'with', productReviews.length, 'reviews');
      }
    }

    // Verify reviews were actually saved
    const reviewCount = await Review.countDocuments();
    console.log('SEED: Total reviews in database after seeding:', reviewCount);
    
    console.log('SEED: Product ratings updated based on reviews');
    return createdReviews;
  } catch (error) {
    console.error('SEED: Error seeding reviews:', error);
    console.error('SEED: Error details:', error.message);
    throw error;
  }
};

const seedQuotes = async (users, products) => {
  try {
    console.log('SEED: Starting quote seeding...');

    const regularUsers = users.filter(user => user.role === 'customer');

    const quotes = [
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
          logoPosition: 'chest',
          logoFile: 'company-logo.png'
        },
        specialRequirements: 'Need embroidered logo instead of printed',
        status: 'pending',
        createdAt: new Date('2024-01-25')
      },
      {
        userId: regularUsers[3]._id,
        productId: products[0]._id,
        quantity: 200,
        unitPrice: 11.99,
        totalAmount: 2398,
        color: 'Black', // Move color to top level
        size: 'L', // Move size to top level
        customization: {
          logo: true,
          logoPosition: 'back',
          logoFile: 'boutique-logo.png'
        },
        specialRequirements: 'Large back print design, need sample first',
        status: 'approved',
        adminNotes: 'Sample approved, ready for production',
        createdAt: new Date('2024-01-20')
      }
    ];

    console.log('SEED: About to insert', quotes.length, 'quotes');
    console.log('SEED: Sample quote structure:', JSON.stringify(quotes[0], null, 2));
    
    const createdQuotes = await Quote.insertMany(quotes);
    console.log('SEED: Quotes created successfully. Count:', createdQuotes.length);

    // Verify quotes were actually saved
    const quoteCount = await Quote.countDocuments();
    console.log('SEED: Total quotes in database after seeding:', quoteCount);

    return createdQuotes;
  } catch (error) {
    console.error('SEED: Error seeding quotes:', error);
    console.error('SEED: Error details:', error.message);
    throw error;
  }
};

const verifySeeding = async () => {
  try {
    console.log('SEED: Verifying final database state...');
    
    const finalCounts = {
      users: await User.countDocuments(),
      categories: await Category.countDocuments(),
      materials: await Material.countDocuments(),
      products: await Product.countDocuments(),
      orders: await Order.countDocuments(),
      reviews: await Review.countDocuments(),
      quotes: await Quote.countDocuments()
    };
    
    console.log('SEED: Final database counts:', finalCounts);
    
    // Sample some data to verify it exists
    const sampleUser = await User.findOne({ role: 'admin' });
    console.log('SEED: Sample admin user:', sampleUser ? { id: sampleUser._id, email: sampleUser.email } : 'Not found');
    
    const sampleProduct = await Product.findOne();
    console.log('SEED: Sample product:', sampleProduct ? { id: sampleProduct._id, name: sampleProduct.name } : 'Not found');
    
    const sampleReview = await Review.findOne();
    console.log('SEED: Sample review:', sampleReview ? { id: sampleReview._id, title: sampleReview.title } : 'Not found');
    
    return finalCounts;
  } catch (error) {
    console.error('SEED: Error verifying seeding:', error);
    throw error;
  }
};

const seedDatabase = async () => {
  try {
    console.log('SEED: ========================================');
    console.log('SEED: Starting database seeding process...');
    console.log('SEED: ========================================');
    
    await connectDB();
    await clearDatabase();

    const users = await seedUsers();
    const categories = await seedCategories();
    const materials = await seedMaterials();
    const products = await seedProducts(categories, materials);
    const orders = await seedOrders(users, products);
    const reviews = await seedReviews(users, products, orders);
    const quotes = await seedQuotes(users, products);

    const finalCounts = await verifySeeding();

    console.log('\n=== SEEDING COMPLETED SUCCESSFULLY ===');
    console.log(`Created ${finalCounts.users} users`);
    console.log(`Created ${finalCounts.categories} categories`);
    console.log(`Created ${finalCounts.materials} materials`);
    console.log(`Created ${finalCounts.products} products`);
    console.log(`Created ${finalCounts.orders} orders`);
    console.log(`Created ${finalCounts.reviews} reviews`);
    console.log(`Created ${finalCounts.quotes} quotes`);
    console.log('=====================================\n');

    process.exit(0);
  } catch (error) {
    console.error('SEED: ========================================');
    console.error('SEED: SEEDING FAILED:', error);
    console.error('SEED: Error message:', error.message);
    console.error('SEED: Stack trace:', error.stack);
    console.error('SEED: ========================================');
    process.exit(1);
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  console.log('SEED: Script started directly, beginning seeding...');
  seedDatabase();
} else {
  console.log('SEED: Script imported as module');
}

module.exports = { seedDatabase };