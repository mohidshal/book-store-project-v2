
require("dotenv").config();

const mongoose = require("mongoose");
const Book = require("./models/Book");


// Sample books for Buyer Panel demonstration
const sampleBooks = [

    {
        demoKey: "book-001",
        title: "Engineering Mathematics",
        author: "B.S. Grewal",
        category: "Mathematics",
        description: "Engineering mathematics study textbook.",
        price: 900,
        stock: 5,
        condition: "Good",
        sellerName: "Sample Books Store",
        images: [
            "https://placehold.co/400x500/e9e9e9/202c4b?text=Engineering+Maths"
        ],
        isDemo: true
    },

    {
        demoKey: "book-002",
        title: "Introduction to Programming",
        author: "E. Balagurusamy",
        category: "Computer Science",
        description: "A textbook for learning programming fundamentals.",
        price: 750,
        stock: 4,
        condition: "Like New",
        sellerName: "Student Book Corner",
        images: [
            "https://placehold.co/400x500/e9e9e9/202c4b?text=Programming"
        ],
        isDemo: true
    },

    {
        demoKey: "book-003",
        title: "College Physics",
        author: "David Halliday",
        category: "Physics",
        description: "Physics textbook for college students.",
        price: 850,
        stock: 3,
        condition: "Good",
        sellerName: "Sample Books Store",
        images: [
            "https://placehold.co/400x500/e9e9e9/202c4b?text=Physics"
        ],
        isDemo: true
    },

    {
        demoKey: "book-004",
        title: "Basic Electrical Engineering",
        author: "V.K. Mehta",
        category: "Electrical",
        description: "Fundamental concepts of electrical engineering.",
        price: 1100,
        stock: 2,
        condition: "Fair",
        sellerName: "College Book House",
        images: [
            "https://placehold.co/400x500/e9e9e9/202c4b?text=Electrical"
        ],
        isDemo: true
    },

    {
        demoKey: "book-005",
        title: "Mechanical Engineering",
        author: "R.K. Jain",
        category: "Mechanical",
        description: "Study material for mechanical engineering.",
        price: 950,
        stock: 4,
        condition: "New",
        sellerName: "Student Book Corner",
        images: [
            "https://placehold.co/400x500/e9e9e9/202c4b?text=Mechanical"
        ],
        isDemo: true
    },

    {
        demoKey: "book-006",
        title: "Computer Fundamentals",
        author: "P.K. Sinha",
        category: "Computer Science",
        description: "Computer fundamentals and basic concepts.",
        price: 600,
        stock: 6,
        condition: "Good",
        sellerName: "Sample Books Store",
        images: [
            "https://placehold.co/400x500/e9e9e9/202c4b?text=Computer+Fundamentals"
        ],
        isDemo: true
    }

];


async function seedBooks() {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("Connected to Buyer Database");

        // Insert only missing demo records.
        // Running this script again will not duplicate them.
        const operations = sampleBooks.map(book => ({
            updateOne: {
                filter: {
                    demoKey: book.demoKey
                },
                update: {
                    $setOnInsert: book
                },
                upsert: true
            }
        }));

        await Book.bulkWrite(operations);

        console.log("Sample books added successfully!");

        console.log("Total sample books:", sampleBooks.length);

    } catch (error) {

        console.error("Seeding error:", error.message);

    } finally {

        await mongoose.disconnect();

    }

}

seedBooks();
