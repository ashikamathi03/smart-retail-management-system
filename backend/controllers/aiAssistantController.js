
const { GoogleGenAI } = require("@google/genai");

const Product = require("../models/product");
const Sales = require("../models/Sales");
const Inventory = require("../models/Inventory");

// Gemini connection
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const GEMINI_MODEL =
    process.env.GEMINI_MODEL || "gemini-3.8-flash";

// Collect real shop data from MongoDB
const getShopData = async () => {
    const now = new Date();

    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [products, inventory, recentSales] = await Promise.all([
        Product.find().lean(),

        Inventory.find()
            .populate("product")
            .lean(),

        Sales.find({
            saleDate: { $gte: thirtyDaysAgo }
        }).lean()
    ]);

    const salesToday = recentSales.filter((sale) => {
        return (
            new Date(sale.saleDate) >= todayStart &&
            new Date(sale.saleDate) < tomorrowStart
        );
    });

    const salesLast7Days = recentSales.filter((sale) => {
        return new Date(sale.saleDate) >= sevenDaysAgo;
    });

    const productSales = {};

    recentSales.forEach((sale) => {
        sale.products.forEach((item) => {
            const productId = String(item.product);

            if (!productSales[productId]) {
                productSales[productId] = {
                    quantitySold: 0,
                    revenue: 0
                };
            }

            productSales[productId].quantitySold += item.quantity;
            productSales[productId].revenue += item.subtotal || 0;
        });
    });

    const productPerformance = products.map((product) => {
        const id = String(product._id);

        const sales = productSales[id] || {
            quantitySold: 0,
            revenue: 0
        };

        const stockRecord = inventory.find((item) => {
            return item.product &&
                String(item.product._id) === id;
        });

        const currentStock = stockRecord
            ? stockRecord.currentStock
            : product.quantity;

        const averageDailySales = sales.quantitySold / 30;

        const daysOfStockRemaining =
            averageDailySales > 0
                ? Math.floor(currentStock / averageDailySales)
                : null;

        const suggestedRestockQuantity =
            averageDailySales > 0
                ? Math.max(
                    0,
                    Math.ceil(averageDailySales * 30 - currentStock)
                )
                : 0;

        return {
            productId: id,
            productName: product.productName,
            productCode: product.productCode,
            category: product.category,
            price: product.price,
            currentStock,
            minimumStock: stockRecord
                ? stockRecord.minimumStock
                : 10,
            quantitySoldLast30Days: sales.quantitySold,
            revenueLast30Days: sales.revenue,
            averageDailySales: Number(
                averageDailySales.toFixed(2)
            ),
            daysOfStockRemaining,
            suggestedRestockQuantity
        };
    });

    const slowMovingProducts = productPerformance.filter(
        (product) => product.quantitySoldLast30Days <= 2
    );

    const restockingSuggestions = productPerformance.filter(
        (product) =>
            product.suggestedRestockQuantity > 0 &&
            product.daysOfStockRemaining <= 30
    );

    const lowStockProducts = productPerformance.filter(
        (product) =>
            product.currentStock <= product.minimumStock
    );

    const expiryDateLimit = new Date(now);
    expiryDateLimit.setDate(expiryDateLimit.getDate() + 30);

    const expiringProducts = products.filter((product) => {
        if (!product.expiryDate) return false;

        const expiry = new Date(product.expiryDate);

        return expiry >= now && expiry <= expiryDateLimit;
    });

    const todayRevenue = salesToday.reduce(
        (total, sale) => total + sale.totalAmount,
        0
    );

    const weeklyRevenue = salesLast7Days.reduce(
        (total, sale) => total + sale.totalAmount,
        0
    );

    const monthlyRevenue = recentSales.reduce(
        (total, sale) => total + sale.totalAmount,
        0
    );

    const unitsSoldToday = salesToday.reduce(
        (total, sale) =>
            total +
            sale.products.reduce(
                (sum, item) => sum + item.quantity,
                0
            ),
        0
    );

    return {
        generatedAt: now,
        summary: {
            totalProducts: products.length,
            totalOrdersToday: salesToday.length,
            todayRevenue,
            unitsSoldToday,
            weeklyRevenue,
            monthlyRevenue,
            totalOrdersLast30Days: recentSales.length
        },
        slowMovingProducts,
        restockingSuggestions,
        lowStockProducts,
        expiringProducts,
        productPerformance
    };
};

// GET /api/ai/insights
const getAIInsights = async (req, res) => {
    try {
        const shopData = await getShopData();

        res.status(200).json({
            success: true,
            message: "Retail insights generated successfully",
            insights: shopData
        });

    } catch (error) {
        console.error("AI Insights Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to generate retail insights",
            error: error.message
        });
    }
};

// POST /api/ai/chat
const chatWithAI = async (req, res) => {
    try {
        const { question } = req.body;

        if (
            !question ||
            typeof question !== "string" ||
            !question.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid question."
            });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                success: false,
                message: "Gemini API key is not configured."
            });
        }

        const shopData = await getShopData();

        const prompt = `
You are the AI Retail Decision Assistant for a skincare
and personal-care retail shop.

You help the shop owner understand sales, products,
inventory, restocking and business performance.

Use ONLY the following shop data when giving numerical
facts or business-specific recommendations.

SHOP DATA:
${JSON.stringify(shopData, null, 2)}

USER QUESTION:
${question.trim()}

INSTRUCTIONS:
1. Give simple, clear and practical answers.
2. Use actual numbers from the provided shop data.
3. Never invent sales, stock or customer information.
4. Explain why you recommend an action.
5. If data is unavailable, clearly mention that.
6. Give suggestions, but never claim that stock or records
   have been changed.
7. Keep the answer relevant to a skincare retail business.
8. Use headings and bullet points when useful.
`;

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt
        });

        res.status(200).json({
            success: true,
            question: question.trim(),
            answer: response.text,
            generatedAt: new Date()
        });

    } catch (error) {
        console.error("Gemini AI Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to get an AI response.",
            error: error.message
        });
    }
};

module.exports = {
    getAIInsights,
    chatWithAI
};
