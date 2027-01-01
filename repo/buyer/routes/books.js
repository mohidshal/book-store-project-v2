
const express = require("express");
const mongoose = require("mongoose");

const Book = require("../../models/Book");
const Seller = require("../../models/Seller");

const blockedSellers = () => Seller.find({ isBlocked: true }).distinct("_id");
const withSellerName = ({ seller, ...book }) => ({
    ...book,
    sellerName: seller?.shopName || book.sellerName
});

const router = express.Router();


// Escape special regex characters
function escapeRegex(value) {

    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

}


// =====================================
// GET ALL BOOKS
// GET /api/books
// =====================================

router.get("/", async (req, res) => {

    try {

        const {
            search,
            category,
            condition,
            sort,
            minPrice,
            maxPrice
        } = req.query;


        // Only display active books with stock
        const filter = {
            isActive: true,
            approval: "Approved",
            seller: { $nin: await blockedSellers() },
            stock: { $gt: 0 }
        };


        // Search by title, author or category
        if (search && search.trim()) {

            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            filter.$or = [
                { title: searchRegex },
                { author: searchRegex },
                { category: searchRegex }
            ];

        }


        // Category filtering
        if (category) {
            filter.category = category;
        }


        // Condition filtering
        if (condition) {

            const allowed = [
                "New",
                "Like New",
                "Good",
                "Fair"
            ];

            if (!allowed.includes(condition)) {

                return res.status(400).json({
                    message: "Invalid book condition"
                });

            }

            filter.condition = condition;

        }


        // Price filtering
        if (minPrice !== undefined || maxPrice !== undefined) {

            filter.price = {};

            if (minPrice !== undefined) {
                filter.price.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                filter.price.$lte = Number(maxPrice);
            }

            if (
                Object.values(filter.price).some(
                    value => !Number.isFinite(value)
                )
            ) {
                return res.status(400).json({
                    message: "Invalid price filter"
                });
            }

            if (
                filter.price.$gte !== undefined &&
                filter.price.$gte < 0
            ) {
                return res.status(400).json({
                    message: "Minimum price cannot be negative"
                });
            }

            if (
                filter.price.$lte !== undefined &&
                filter.price.$lte < 0
            ) {
                return res.status(400).json({
                    message: "Maximum price cannot be negative"
                });
            }

        }


        // Sorting
        let sortOption = {
            createdAt: -1
        };

        if (sort === "price-low") {
            sortOption = { price: 1 };
        }

        if (sort === "price-high") {
            sortOption = { price: -1 };
        }


        // Fetch books from MongoDB
        const books = await Book.find(filter)
            .sort(sortOption)
            .limit(100)
            .populate("seller", "shopName")
            .lean();


        res.status(200).json({
            success: true,
            total: books.length,
            books: books.map(withSellerName)
        });


    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to retrieve books"
        });

    }

});


// =====================================
// GET SINGLE BOOK DETAILS
// GET /api/books/:id
// =====================================

router.get("/:id", async (req, res) => {

    try {

        const { id } = req.params;


        // Validate MongoDB ObjectId
        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: "Invalid book ID"
            });

        }


        const book = await Book.findOne({

            _id: id,

            isActive: true,
            approval: "Approved",
            seller: { $nin: await blockedSellers() }

        }).populate("seller", "shopName").lean();


        if (!book) {

            return res.status(404).json({
                message: "Book not found"
            });

        }


        res.status(200).json({
            success: true,
            book: withSellerName(book)
        });


    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to retrieve book details"
        });

    }

});


module.exports = router;
