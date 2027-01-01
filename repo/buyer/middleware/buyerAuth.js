
const jwt = require("jsonwebtoken");
const Buyer = require("../../models/Buyer");

// Buyer authentication middleware

async function buyerAuth(req, res, next) {

    try {

        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {

            return res.status(401).json({
                message: "Please login to access this resource"
            });

        }

        // Extract JWT
        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const buyer = decoded.buyerId && await Buyer.findById(decoded.buyerId).select("isBlocked");
        if (!buyer || buyer.isBlocked) {
            return res.status(401).json({ message: "Please login again." });
        }

        // Attach buyer ID to request
        req.buyerId = decoded.buyerId;

        // Continue to route
        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token. Please login again."
        });

    }

}

module.exports = buyerAuth;
