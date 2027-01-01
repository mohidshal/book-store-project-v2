const express = require("express");
const mongoose = require("mongoose");

const Order = require("../../models/Order");
const Book = require("../../models/Book");
const Buyer = require("../../models/Buyer");
const Seller = require("../../models/Seller");
const buyerAuth = require("../middleware/buyerAuth");

const router = express.Router();

function makeError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

// =============================================
// PLACE ORDER
// POST /api/orders
// Requires a valid buyer JWT.
// =============================================
router.post("/", buyerAuth, async (req, res) => {
    let session;

    try {
        const { items, shippingAddress, paymentMethod } = req.body;

        if (!mongoose.isValidObjectId(req.buyerId)) {
            return res.status(401).json({ message: "Please login again." });
        }

        if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
            return res.status(400).json({ message: "Your cart is empty or contains too many different books." });
        }

        if (paymentMethod !== "COD") {
            return res.status(400).json({ message: "Only Cash on Delivery is currently available." });
        }

        const address = {
            fullName: String(shippingAddress?.fullName || "").trim(),
            phone: String(shippingAddress?.phone || "").trim(),
            address: String(shippingAddress?.address || "").trim(),
            city: String(shippingAddress?.city || "").trim()
        };

        if (
            address.fullName.length < 2 || address.fullName.length > 100 ||
            address.phone.length < 7 || address.phone.length > 25 ||
            address.address.length < 5 || address.address.length > 500 ||
            address.city.length < 2 || address.city.length > 100
        ) {
            return res.status(400).json({ message: "Please provide valid delivery details." });
        }

        // Validate IDs and quantities. Combine duplicate book IDs safely.
        const requestedQuantities = new Map();

        for (const item of items) {
            const bookId = String(item?.bookId || "");
            const quantity = Number(item?.quantity);

            if (!mongoose.isValidObjectId(bookId)) {
                return res.status(400).json({ message: "Your cart contains an invalid book." });
            }

            if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 50) {
                return res.status(400).json({ message: "A book quantity is invalid." });
            }

            const combinedQuantity = (requestedQuantities.get(bookId) || 0) + quantity;
            if (combinedQuantity > 50) {
                return res.status(400).json({ message: "Maximum quantity for one book is 50." });
            }

            requestedQuantities.set(bookId, combinedQuantity);
        }

        // A transaction ensures stock changes and order creation either all
        // succeed together or are rolled back together. MongoDB Atlas supports this.
        session = await mongoose.startSession();
        let savedOrders = [];

        await session.withTransaction(async () => {
            const buyer = await Buyer.findById(req.buyerId)
                .select("_id")
                .session(session);

            if (!buyer) {
                throw makeError("Buyer account was not found. Please login again.", 401);
            }

            const bookIds = [...requestedQuantities.keys()];
            const blocked = await Seller.find({ isBlocked: true }).distinct("_id").session(session);

            const databaseBooks = await Book.find({
                approval: "Approved",
                seller: { $nin: blocked },
                _id: { $in: bookIds },
                isActive: true
            }).session(session);

            const booksById = new Map(
                databaseBooks.map(book => [String(book._id), book])
            );

            const orderItems = [];
            let subtotal = 0;

            for (const [bookId, quantity] of requestedQuantities.entries()) {
                const book = booksById.get(bookId);

                if (!book) {
                    throw makeError("One of the selected books is no longer available.", 409);
                }

                if (book.stock < quantity) {
                    throw makeError(`Not enough stock for "${book.title}". Please update your cart.`, 409);
                }

                const unitPrice = Number(book.price);
                if (!Number.isFinite(unitPrice) || unitPrice < 0) {
                    throw makeError(`The price for "${book.title}" is invalid.`, 409);
                }

                // Atomically reduce stock only if enough stock still exists.
                const stockUpdate = await Book.updateOne(
                    {
                        _id: book._id,
                        isActive: true,
                        stock: { $gte: quantity }
                    },
                    { $inc: { stock: -quantity } },
                    { session }
                );

                if (stockUpdate.modifiedCount !== 1) {
                    throw makeError(`Stock changed for "${book.title}". Please try again.`, 409);
                }

                const lineTotal = Math.round(unitPrice * quantity * 100) / 100;
                subtotal = Math.round((subtotal + lineTotal) * 100) / 100;

                orderItems.push({
                    seller: book.seller,
                    book: book._id,
                    title: book.title,
                    author: book.author,
                    image: book.images?.[0] || "",
                    unitPrice,
                    quantity,
                    lineTotal
                });
            }

            // Delivery is currently set to zero because no delivery fee rule
            // has been configured in the project yet.
            const deliveryFee = 0;
            // Har book ka alag order, taake har seller ko apna order mile
            const docs = orderItems.map(({ seller, ...item }) => ({
                buyer: buyer._id,
                items: [item],
                shippingAddress: address,
                paymentMethod: "COD",
                subtotal: item.lineTotal,
                deliveryFee,
                total: item.lineTotal + deliveryFee,
                status: "Pending",
                // Seller dashboard aur admin panel ki fields
                book: item.book,
                seller,
                buyerName: address.fullName,
                buyerPhone: address.phone,
                address: `${address.address}, ${address.city}`,
                quantity: item.quantity,
                totalPrice: item.lineTotal
            }));

            savedOrders = await Order.create(docs, { session, ordered: true });

        });


        const savedOrder = savedOrders[0];

        return res.status(201).json({
            success: true,
            message: "Order placed successfully.",
            order: savedOrder,
            orders: savedOrders
        });


    } catch (error) {
        console.error("Place order error:", error);

        const statusCode = error.statusCode || 500;
        const message = error.statusCode
            ? error.message
            : "Unable to place your order. Please try again.";

        return res.status(statusCode).json({ message });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
});

// =============================================
// GET ALL ORDERS FOR THE LOGGED-IN BUYER
// GET /api/orders/my-orders
// =============================================
router.get("/my-orders", buyerAuth, async (req, res) => {
    try {
        const orders = await Order.find({ buyer: req.buyerId })
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            total: orders.length,
            orders
        });
    } catch (error) {
        console.error("Fetch buyer orders error:", error);
        return res.status(500).json({ message: "Unable to retrieve your orders." });
    }
});

// =============================================
// GET ONE ORDER (only if it belongs to this buyer)
// GET /api/orders/:id
// =============================================
router.get("/:id", buyerAuth, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid order ID." });
        }

        const order = await Order.findOne({
            _id: req.params.id,
            buyer: req.buyerId
        }).lean();

        if (!order) {
            return res.status(404).json({ message: "Order not found." });
        }

        return res.status(200).json({ success: true, order });
    } catch (error) {
        console.error("Fetch order error:", error);
        return res.status(500).json({ message: "Unable to retrieve this order." });
    }
});

module.exports = router;