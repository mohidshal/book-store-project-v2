# Admin Panel

1. `admin` folder ko project ke root me rakhein, phir root me `npm install`
2. `admin/.env.example` ko copy karke `admin/.env` banayein aur password badlein
3. `node admin/server.js` -> http://localhost:5001

Deploy: Start command `node admin/server.js`, env variables: MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_JWT_SECRET

## Team member ko ye lines add karni hongi (tabhi Block / Approve asar karega)
routes/auth.js, login me password check ke baad:

    if (seller.get('isBlocked')) return res.status(403).json({ message: 'Account blocked' });

Buyer panel me sirf approved books dikhayein:

    Book.find({ approval: 'Approved' })

## Report bhejna (buyer/seller panel se)
POST <admin-url>/api/admin/reports/submit
{ "type": "Book", "subject": "...", "message": "...", "reportedBy": "..." }
