const { randomUUID } = require('crypto');

const User = require('../models/User.js');
const Order = require('../models/Order.js');
const Quote = require('../models/Quote.js');
const { generatePasswordHash, validatePassword } = require('../utils/password.js');

class UserService {
  static async list() {
    try {
      return User.find();
    } catch (err) {
      throw new Error('Database error while listing users: ' + err);
    }
  }

  static async get(id) {
    try {
      console.log(`Fetching user with ID: ${id}`);
      const user = await User.findOne({ _id: id }).exec();
      console.log(`User found: ${user ? 'Yes' : 'No'}`);
      return user;
    } catch (err) {
      console.error(`Error fetching user ${id}:`, err);
      throw new Error('Database error while getting the user by their ID: ' + err);
    }
  }

  static async getByEmail(email) {
    try {
      return User.findOne({ email }).exec();
    } catch (err) {
      throw new Error('Database error while getting the user by their email: ' + err);
    }
  }

  static async update(id, data) {
    try {
      // Remove sensitive fields that shouldn't be updated directly
      const { password, refreshToken, createdAt, ...updateData } = data;

      console.log('Updating user ' + id + ' with data:', updateData);
      const updatedUser = await User.findOneAndUpdate({ _id: id }, updateData, { new: true, upsert: false });
      console.log(`User ${id} updated successfully`);
      return updatedUser;
    } catch (err) {
      console.error(`Error updating user ${id}:`, err);
      throw new Error('Database error while updating user ' + id + ': ' + err);
    }
  }

  static async delete(id) {
    try {
      const result = await User.deleteOne({ _id: id }).exec();
      return (result.deletedCount === 1);
    } catch (err) {
      throw new Error('Database error while deleting user ' + id + ': ' + err);
    }
  }

  static async authenticateWithPassword(email, password) {
    if (!email) throw new Error('Email is required');
    if (!password) throw new Error('Password is required');

    try {
      const user = await User.findOne({email}).exec();
      if (!user) return null;

      const passwordValid = await validatePassword(password, user.password);
      if (!passwordValid) return null;

      // Update lastLoginAt without triggering validation on the entire document
      await User.updateOne({ _id: user._id }, { lastLoginAt: Date.now() }, { runValidators: false });

      // Return the user with updated lastLoginAt
      user.lastLoginAt = Date.now();
      console.log('User ' + email + ' authenticated successfully');
      return user;
    } catch (err) {
      throw new Error('Database error while authenticating user ' + email + ' with password: ' + err);
    }
  }

  static async create({ email, password, companyName, businessType, address, firstName = '', lastName = '', phone = '', position = '', website = '', taxId = '', city = '', state = '', zipCode = '' }) {
    console.log('=== UserService.create START ===');
    console.log('Received parameters:', { email, companyName, businessType, address, firstName, lastName, phone, position, website, taxId, city, state, zipCode });

    if (!email) {
      console.log('Validation failed: Email is required');
      throw new Error('Email is required');
    }
    if (!password) {
      console.log('Validation failed: Password is required');
      throw new Error('Password is required');
    }
    if (!companyName) {
      console.log('Validation failed: Company name is required');
      throw new Error('Company name is required');
    }

    try {
      console.log('Checking if user already exists with email:', email);
      const existingUser = await User.findOne({ email }).exec();
      if (existingUser) {
        console.log('User already exists with email:', email);
        throw new Error('User with this email already exists');
      }

      console.log('Generating password hash...');
      const hashedPassword = await generatePasswordHash(password);
      console.log('Password hash generated successfully');

      const userData = {
        email,
        password: hashedPassword,
        companyName,
        businessType,
        address,
        firstName,
        lastName,
        phone,
        position,
        website,
        taxId,
        city,
        state,
        zipCode,
        createdAt: new Date(),
        lastLoginAt: null
      };

      console.log('Creating new user with data:', { ...userData, password: '[HIDDEN]' });
      const newUser = new User(userData);
      const savedUser = await newUser.save();
      console.log('User created successfully with ID:', savedUser._id);
      console.log('=== UserService.create END ===');
      return savedUser;
    } catch (err) {
      console.error('Error in UserService.create:', err.message);
      console.error('Full error:', err);
      throw new Error('Database error while creating user: ' + err.message);
    }
  }

  static async getStats(userId) {
    try {
      console.log(`Calculating stats for user: ${userId}`);

      // Get user's orders
      const orders = await Order.find({ userId }).exec();
      console.log(`Found ${orders.length} orders for user ${userId}`);

      // Get user's quotes
      const quotes = await Quote.find({ userId }).exec();
      console.log(`Found ${quotes.length} quotes for user ${userId}`);

      // Calculate total orders and total spent
      const totalOrders = orders.length;
      const totalSpent = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

      // Calculate average rating (from completed orders)
      const completedOrders = orders.filter(order => order.status === 'delivered');
      const avgRating = completedOrders.length > 0 
        ? completedOrders.reduce((sum, order) => sum + (order.rating || 0), 0) / completedOrders.length 
        : 0;

      // Calculate this month and this year orders
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfYear = new Date(now.getFullYear(), 0, 1);

      const thisMonth = orders.filter(order => 
        new Date(order.createdAt) >= startOfMonth
      ).length;

      const thisYear = orders.filter(order => 
        new Date(order.createdAt) >= startOfYear
      ).length;

      // Calculate favorite category
      const categoryCount = {};
      orders.forEach(order => {
        if (order.product && order.product.category) {
          categoryCount[order.product.category] = (categoryCount[order.product.category] || 0) + 1;
        }
      });

      const favoriteCategory = Object.keys(categoryCount).length > 0 
        ? Object.keys(categoryCount).reduce((a, b) => categoryCount[a] > categoryCount[b] ? a : b)
        : 'N/A';
      
      const favoriteCategoryCount = categoryCount[favoriteCategory] || 0;

      const stats = {
        totalOrders,
        totalSpent: Math.round(totalSpent * 100) / 100, // Round to 2 decimal places
        avgRating: Math.round(avgRating * 10) / 10, // Round to 1 decimal place
        thisMonth,
        thisYear,
        favoriteCategory,
        favoriteCategoryCount
      };

      console.log(`Calculated stats for user ${userId}:`, stats);
      return stats;
    } catch (err) {
      console.error(`Error calculating stats for user ${userId}:`, err);
      throw new Error('Database error while getting user stats: ' + err);
    }
  }
}

module.exports = UserService;