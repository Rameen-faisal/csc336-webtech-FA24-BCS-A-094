# Urban Threads - Lab Final

Name: Rameen Faisal
Roll Number: FA24-BCS-094

## Personal Numbers
- N = 94
- P = 12 (products to seed)
- Q = 7 (max quantity per product in cart)
- T = 9400 (free shipping threshold in Rs.)

## How to Run

Required environment variables (in `final/.env`):
- `PORT=3000`
- `MONGO_URI=your_mongodb_connection_string`
- `SESSION_SECRET=your_session_secret`

Commands:
```bash
npm install
npm run seed
npm start
```

Open `http://localhost:3000` in the browser.

## Routes
- `GET /` - Home page showing all products from MongoDB
- `GET /products/:id` - Product detail page (404 if invalid or missing)
- `POST /cart/add/:id` - Add a product to the session cart
- `GET /cart` - Show the shopping cart with subtotal, shipping, and total
- `POST /cart/update/:id` - Update quantity of an item in the cart
- `POST /cart/remove/:id` - Remove an item from the cart
- `POST /cart/clear` - Empty the cart

## Files Changed / Added
- `app.js`
- `seed.js`
- `package.json`
- `.env.example`
- `.gitignore`
- `models/Product.js`
- `routes/products.js`
- `routes/cart.js`
- `middleware/locals.js`
- `middleware/requestLogger.js`
- `views/index.ejs`
- `views/product.ejs`
- `views/cart.ejs`
- `views/404.ejs`
- `views/500.ejs`
- `views/partials/header.ejs`
- `views/partials/footer.ejs`
- `public/`

## AI Tools Used
- Gemini