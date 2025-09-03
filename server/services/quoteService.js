const Quote = require('../models/Quote');
const Product = require('../models/Product');

class QuoteService {
  async createQuote(userId, quoteData) {
    try {
      console.log('Creating quote for user', userId, 'with data:', quoteData);

      // Extract customization data properly
      const customization = quoteData.customization || {};
      
      // Get product to determine unit price
      const product = await Product.findById(quoteData.productId);
      if (!product) {
        throw new Error('Product not found');
      }

      // Prepare quote data with proper field mapping
      const quote = new Quote({
        userId,
        productId: quoteData.productId,
        quantity: quoteData.quantity,
        color: customization.color || quoteData.color,
        size: customization.size || quoteData.size,
        hasLogo: quoteData.hasLogo || customization.hasLogo || false,
        logoPosition: quoteData.logoPosition || customization.logoPosition || 'chest',
        logoSize: quoteData.logoSize || customization.logoSize || 5,
        customRequirements: quoteData.customRequirements || quoteData.message || '',
        unitPrice: product.price,
        status: 'pending'
      });

      console.log('Quote object before save:', {
        userId: quote.userId,
        productId: quote.productId,
        quantity: quote.quantity,
        color: quote.color,
        size: quote.size,
        hasLogo: quote.hasLogo,
        logoPosition: quote.logoPosition,
        logoSize: quote.logoSize,
        customRequirements: quote.customRequirements,
        unitPrice: quote.unitPrice,
        status: quote.status
      });

      const savedQuote = await quote.save();
      console.log('Quote created successfully:', savedQuote.quoteNumber);

      return savedQuote;
    } catch (error) {
      console.error('Error creating quote:', error.message);
      throw error;
    }
  }

  async getQuoteById(quoteId) {
    try {
      const quote = await Quote.findById(quoteId)
        .populate('userId', 'firstName lastName email companyName')
        .populate('productId', 'name description price image');
      
      if (!quote) {
        throw new Error('Quote not found');
      }

      return quote;
    } catch (error) {
      console.error('Error fetching quote:', error.message);
      throw error;
    }
  }

  async getUserQuotes(userId, filters = {}) {
    try {
      const query = { userId };

      // Apply filters
      if (filters.status) {
        query.status = filters.status;
      }

      if (filters.productId) {
        query.productId = filters.productId;
      }

      const quotes = await Quote.find(query)
        .populate('productId', 'name description price image')
        .sort({ createdAt: -1 });

      return quotes;
    } catch (error) {
      console.error('Error fetching user quotes:', error.message);
      throw error;
    }
  }

  async updateQuoteStatus(quoteId, status, notes = '') {
    try {
      const quote = await Quote.findById(quoteId);
      
      if (!quote) {
        throw new Error('Quote not found');
      }

      quote.status = status;
      if (notes) {
        quote.notes = notes;
      }

      const updatedQuote = await quote.save();
      console.log('Quote status updated:', quoteId, 'to', status);

      return updatedQuote;
    } catch (error) {
      console.error('Error updating quote status:', error.message);
      throw error;
    }
  }

  async getQuoteStats(userId) {
    try {
      const stats = await Quote.aggregate([
        { $match: { userId: userId } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$totalAmount' }
          }
        }
      ]);

      const result = {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        expired: 0,
        totalValue: 0
      };

      stats.forEach(stat => {
        result.total += stat.count;
        result[stat._id] = stat.count;
        result.totalValue += stat.totalAmount || 0;
      });

      return result;
    } catch (error) {
      console.error('Error fetching quote stats:', error.message);
      throw error;
    }
  }
}

module.exports = new QuoteService();