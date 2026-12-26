# Seller Panel - Book Selling (Midterm Project)

## Run karne ka tareeqa
1. MongoDB install/start karein (ya MongoDB Atlas ka link `.env` me dalein)
2. `npm install`
3. `npm run seed`   (optional - demo data: demo@seller.com / 123456)
4. `npm start`
5. Browser me kholein: http://localhost:5000

## Folder structure
- models/      -> Seller, Book, Order (Mongoose schemas)
- routes/      -> auth, books, orders (Express routes)
- middleware/  -> auth (JWT), upload (Multer), errorHandler
- public/      -> Frontend (HTML, CSS, JS)
- uploads/     -> Book pictures yahan save hoti hain

## API
POST /api/auth/register | POST /api/auth/login | GET /api/auth/me
GET/POST /api/books | PUT/DELETE /api/books/:id | PUT /api/books/:id/stock
GET /api/orders | PUT /api/orders/:id/status
