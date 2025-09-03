const express = require("express");
const { requireAuth } = require("./middleware/auth");
const Order = require("../models/Order");
const Product = require("../models/Product");

const router = express.Router();

// Get dashboard statistics
// Get dashboard statistics
router.get("/stats", requireAuth, async (req, res) => {
  try {
    console.log(`Fetching dashboard stats for user ${req.user._id}`);

    const userId = req.user._id;

    // Get total orders for this user
    const totalOrders = await Order.countDocuments({ userId });
    console.log(`Total orders for user ${userId}: ${totalOrders}`);

    // Debug: First, let's see ALL orders for this user
    const allOrders = await Order.find({ userId })
      .select("status totalAmount orderNumber createdAt")
      .lean();
    console.log(
      `All orders for user ${userId}:`,
      JSON.stringify(allOrders, null, 2)
    );

    // Debug: Check what statuses exist in your orders
    const statusDistribution = await Order.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);
    console.log(`Status distribution for user ${userId}:`, statusDistribution);

    // Try getting total spent from ALL orders first (regardless of status)
    const allOrdersTotalResult = await Order.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);
    const allOrdersTotal =
      allOrdersTotalResult.length > 0 ? allOrdersTotalResult[0].total : 0;
    console.log(`Total from ALL orders for user ${userId}: ${allOrdersTotal}`);

    // Get total spent (sum of all orders except cancelled/rejected)
    // Exclude only clearly negative statuses, include everything else
    const totalSpentResult = await Order.aggregate([
      {
        $match: {
          userId,
          status: {
            $not: { $in: ["cancelled", "canceled", "rejected", "failed"] },
          },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);
    const totalSpent =
      totalSpentResult.length > 0 ? totalSpentResult[0].total : 0;
    console.log(`Total spent for user ${userId}: ${totalSpent}`);

    // Get pending quotes count (this would need Quote model)
    const pendingQuotes = 0; // Placeholder
    console.log(`Pending quotes for user ${userId}: ${pendingQuotes}`);

    // Get active products count
    const activeProducts = await Product.countDocuments({ isActive: true });
    console.log(`Active products: ${activeProducts}`);

    // Calculate monthly growth
    const currentMonth = new Date();
    const lastMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() - 1,
      1
    );
    const thisMonthStart = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      1
    );

    const thisMonthOrders = await Order.countDocuments({
      userId,
      createdAt: { $gte: thisMonthStart },
    });

    const lastMonthOrders = await Order.countDocuments({
      userId,
      createdAt: { $gte: lastMonth, $lt: thisMonthStart },
    });

    const monthlyGrowth =
      lastMonthOrders === 0
        ? 100
        : Math.round(
            ((thisMonthOrders - lastMonthOrders) / lastMonthOrders) * 100
          );
    console.log(
      `Monthly growth for user ${userId}: ${monthlyGrowth}% (this month: ${thisMonthOrders}, last month: ${lastMonthOrders})`
    );

    // Calculate yearly growth
    const currentYear = new Date().getFullYear();
    const lastYear = currentYear - 1;

    const thisYearOrders = await Order.countDocuments({
      userId,
      createdAt: { $gte: new Date(currentYear, 0, 1) },
    });

    const lastYearOrders = await Order.countDocuments({
      userId,
      createdAt: {
        $gte: new Date(lastYear, 0, 1),
        $lt: new Date(currentYear, 0, 1),
      },
    });

    const yearlyGrowth =
      lastYearOrders === 0
        ? 100
        : Math.round(
            ((thisYearOrders - lastYearOrders) / lastYearOrders) * 100
          );
    console.log(
      `Yearly growth for user ${userId}: ${yearlyGrowth}% (this year: ${thisYearOrders}, last year: ${lastYearOrders})`
    );

    const stats = {
      totalOrders,
      totalSpent: Math.round(totalSpent * 100) / 100,
      pendingQuotes,
      activeProducts,
      monthlyGrowth,
      yearlyGrowth,
    };

    console.log(`Final calculated stats for user ${userId}:`, stats);

    res.status(200).json({
      success: true,
      data: { stats },
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get featured products
router.get("/featured-products", requireAuth, async (req, res) => {
  try {
    console.log("Fetching featured products for dashboard");

    const featuredProducts = await Product.find({ isActive: true })
      .populate("category", "name")
      .populate("material", "name")
      .sort({ rating: -1 })
      .limit(3);

    console.log(`Found ${featuredProducts.length} featured products`);

    const formattedProducts = featuredProducts.map((product) => ({
      _id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      category: product.category?.name || "Uncategorized",
      rating: product.rating,
      reviews: product.reviews,
      minOrder: product.minOrder,
      material: product.material?.name || "Unknown",
    }));

    res.status(200).json({
      success: true,
      data: { products: formattedProducts },
    });
  } catch (error) {
    console.error("Error fetching featured products:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get recent orders
router.get("/recent-orders", requireAuth, async (req, res) => {
  try {
    console.log(`Fetching recent orders for user ${req.user._id}`);

    const userId = req.user._id;

    const recentOrders = await Order.find({ userId })
      .populate("productId", "name image")
      .sort({ createdAt: -1 })
      .limit(5);

    console.log(
      `Found ${recentOrders.length} recent orders for user ${userId}`
    );

    const formattedOrders = recentOrders.map((order) => ({
      _id: order._id,
      orderNumber: order.orderNumber,
      productName: order.productName || order.productId?.name,
      productImage: order.productImage || order.productId?.image,
      quantity: order.quantity,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
      progress: order.progress || 0,
    }));

    res.status(200).json({
      success: true,
      data: { orders: formattedOrders },
    });
  } catch (error) {
    console.error("Error fetching recent orders:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
