const Quote = require('../models/Quote');
const Product = require('../models/Product');

class QuoteService {
  static async createQuote(userId, quoteData) {
    try {
      const { productId, quantity, color, size, customization, specialRequirements } = quoteData;

      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      const quote = new Quote({
        userId,
        productId,
        quantity,
        color,
        size,
        customization: customization || {},
        specialRequirements: specialRequirements || '',
        unitPrice: product.price,
        totalAmount: product.price * quantity,
        status: 'pending'
      });

      await quote.save();
      await quote.populate('userId', 'firstName lastName email companyName');
      await quote.populate('productId', 'name image price');
      
      return quote;
    } catch (error) {
      console.error('Error creating quote:', error);
      throw error;
    }
  }

  static async getUserQuotes(userId, options = {}) {
    try {
      const { page = 1, limit = 10 } = options;
      const skip = (page - 1) * limit;

      const quotes = await Quote.find({ userId })
        .populate('productId', 'name image price')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Quote.countDocuments({ userId });

      return {
        quotes,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error fetching user quotes:', error);
      throw error;
    }
  }

  static async getQuoteById(quoteId, userId = null) {
    try {
      const filter = { _id: quoteId };
      if (userId) {
        filter.userId = userId;
      }

      const quote = await Quote.findOne(filter)
        .populate('userId', 'firstName lastName email companyName')
        .populate('productId', 'name image price');

      return quote;
    } catch (error) {
      console.error('Error fetching quote:', error);
      throw error;
    }
  }

  static async updateQuoteStatus(quoteId, updateData) {
    try {
      const { status, adminNotes, unitPrice } = updateData;

      const quote = await Quote.findById(quoteId);
      if (!quote) {
        throw new Error('Quote not found');
      }

      quote.status = status;
      if (adminNotes) quote.adminNotes = adminNotes;
      if (unitPrice) {
        quote.unitPrice = unitPrice;
        quote.totalAmount = unitPrice * quote.quantity;
      }

      await quote.save();
      await quote.populate('userId', 'firstName lastName email companyName');
      await quote.populate('productId', 'name image price');
      
      return quote;
    } catch (error) {
      console.error('Error updating quote status:', error);
      throw error;
    }
  }

  static async getAllQuotes(options = {}) {
    try {
      const { page = 1, limit = 10, status } = options;
      const skip = (page - 1) * limit;

      const filter = {};
      if (status) {
        filter.status = status;
      }

      const quotes = await Quote.find(filter)
        .populate('userId', 'firstName lastName email companyName')
        .populate('productId', 'name image price')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Quote.countDocuments(filter);

      return {
        quotes,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error fetching all quotes:', error);
      throw error;
    }
  }
}

module.exports = QuoteService;