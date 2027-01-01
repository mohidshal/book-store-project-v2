// Demo data ke liye: npm run seed
// Buyer panel doosra member bana raha hai, isliye yahan se test orders ban jate hain.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Seller = require('./models/Seller');
const Book = require('./models/Book');
const Order = require('./models/Order');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const old = await Seller.find({ email: 'demo@seller.com' }).distinct('_id');
  await Order.deleteMany({ seller: { $in: old } });
  await Book.deleteMany({ seller: { $in: old } });
  await Seller.deleteMany({ _id: { $in: old } });

  const seller = await Seller.create({
    name: 'Demo Seller',
    shopName: 'Old Books Corner',
    email: 'demo@seller.com',
    phone: '03001234567',
    password: await bcrypt.hash('123456', 10),
  });

  const books = await Book.insertMany([
    { seller: seller._id, approval: 'Approved', title: 'Atomic Habits', author: 'James Clear', price: 1200, stock: 5, condition: 'Like New', description: 'Self improvement book.' },
    { seller: seller._id, approval: 'Approved', title: 'The Alchemist', author: 'Paulo Coelho', price: 800, stock: 2, condition: 'Good', description: 'A famous novel.' },
    { seller: seller._id, approval: 'Approved', title: 'Clean Code', author: 'Robert C. Martin', price: 2500, stock: 0, condition: 'Fair', description: 'Programming book.' },
  ]);

  await Order.insertMany([
    { book: books[0]._id, seller: seller._id, buyerName: 'Ali Khan', buyerPhone: '03111111111', address: 'Gulshan, Karachi', quantity: 1, totalPrice: 1200 },
    { book: books[1]._id, seller: seller._id, buyerName: 'Sara Ahmed', buyerPhone: '03222222222', address: 'DHA, Karachi', quantity: 2, totalPrice: 1600, status: 'Confirmed' },
  ]);

  const sampleBooks = require('./buyer/seedBooks');
  await Book.insertMany(sampleBooks.map((b) => ({ ...b, seller: seller._id, approval: 'Approved' })));

  console.log('Demo data ready. Login: demo@seller.com / 123456');
  process.exit();
}

seed();
