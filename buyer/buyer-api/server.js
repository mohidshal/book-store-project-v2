
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();


// Middleware
app.use(cors());
app.use(express.json());


// Test API
app.get("/", (req, res) => {

    res.send("Buyer Panel API is running!");

});


// Buyer authentication routes
app.use("/api/buyers", require("./routes/buyers"));

// Book listing and details APIs
app.use("/api/books", require("./routes/books"));

// Buyer order placement and order history APIs
app.use("/api/orders", require("./routes/orders"));


// Start server
const PORT = process.env.PORT || 5001;


async function startServer() {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("Buyer Database Connected Successfully!");

        console.log(
            "Database:",
            mongoose.connection.name
        );

        app.listen(PORT, () => {

            console.log(
                `Buyer API running on port ${PORT}`
            );

        });

    } catch (error) {

        console.error(
            "Database connection failed:",
            error.message
        );

    }

}

startServer();
