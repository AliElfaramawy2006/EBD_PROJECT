# Nema


**Course:** Electronic Business Development (BINF 503) · Winter 2026
**Instructor:** Dr. Nourhan Hamdi
**Teaching Assistants:** Mr. Nour Gaser, Mr. Omar Alaa, Ms. Mariam Khalid, Mr. Younes Zied, Mr. Mahmoud Hani

## 1. Team
| Name | Student ID | Tutorial group | GitHub username |
|---|---|---|---|
| Ali Elfaramawy | 16002753 | T6 | AliElFaramawy2006 |
| Omar Ahmed Saleh | 16001575 | T2 | omarsaleh24680-cyber |
| Youssef Abdelbaset | 16001329 | T7 | youssef414 |
| Omar Elsayed | 16002710 | T2 | omaraelsayed2006-creator |
| Mennatallah Mohamed | 16008687 | T2 | nanomoha2006-coder |


## 2. The idea
Nema is a hyperlocal surplus food rescue marketplace designed for Egyptian university students, budget-conscious households, and local food businesses (bakeries, cafes, and supermarkets). It solves the dual real-world problems of daily commercial food waste and rising meal costs by allowing partner shops to list unsold end-of-day food bundles at 50–70% off, enabling nearby users to reserve and pick them up before closing time.



## 3. Features

### 3.1 The full product
- **User Registration and Login:** Users and partner food businesses can create accounts and log in securely.

- **Business Registration and Management:** Bakeries, cafes, and supermarkets can register their businesses and manage their profiles.

- **Surplus Food Listings:** Partner businesses can publish food bundles with descriptions, discounted prices, quantities, pickup locations, and collection deadlines.

- **Browse and Search Food Bundles:** Users can browse available food bundles and filter them by category, price, and nearby location.

- **Food Bundle Reservations:** Users can reserve available food bundles and receive reservation confirmation.

- **Reservation Management:** Businesses can view incoming reservations and confirm or cancel them.

- **Pickup and Order Status:** Users and businesses can track reservation status, including reserved, ready for pickup, and collected.

- **Future Features:** The platform could eventually include online payments, push notifications, ratings and reviews, and personalized food recommendations.





### 3.2 The use cases we will build


| # | Use case | What the user does | What they see | What is stored |
|---|---|---|---|---|
| 1 | Registration and Login | Creates an account using name, email, and password, or logs in using existing credentials | Their personalized home page with their name and account information | A User document containing name, email, and securely hashed password |
| 2 | Manage Food Listings | A registered business creates, edits, or deletes surplus food bundles with descriptions, prices, quantities, and pickup deadlines | A list of published food bundles and confirmation of successful changes | FoodListing documents containing bundle details, business ID, and availability status |
| 3 | Browse Food Bundles and Make Reservations | Browses nearby available food bundles, views details, and reserves a bundle | Available bundles, discounted prices, pickup locations, and reservation confirmation | A Reservation document containing user ID, listing ID, quantity, and reservation status |
| 4 | Manage Reservations and Pickup Status | A business views incoming reservations, confirms or cancels them, and updates orders as ready for pickup or collected | A list of reservations with their current statuses | Updated Reservation documents containing confirmation and pickup status |
| 5 | Manage User and Business Profiles | Users and businesses view and update their profile information and can delete their accounts | Their updated profile information and confirmation of successful changes | Updated or deleted User and Business documents |


## 4. Who owns what

| Member | Use case |
|---|---|
| Omar Elsayed | 1. Registration and Login |
| Ali Elfaramawy | 2. Manage Food Listings |
| Mennatallah Mohamed | 3. Browse Food Bundles and Make Reservations |
| Youssef Abdelbaset | 4. Manage Reservations and Pickup Status |
| Omar Ahmed Saleh | 5. Manage User and Business Profiles |

## 5. Data model

```js
const mongoose = require('mongoose');
```

### User
```js
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['CUSTOMER', 'BUSINESS'],
    default: 'CUSTOMER'
  }
}, { timestamps: true });
```

### Business

```js
const businessSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  businessName: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['BAKERY', 'CAFE', 'SUPERMARKET', 'OTHER'],
    required: true
  },
  address: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  }
}, { timestamps: true });
```

### FoodListing

```js
const foodListingSchema = new mongoose.Schema({
  business: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Business',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  originalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  discountedPrice: {
    type: Number,
    required: true,
    min: 0
  },
  quantityAvailable: {
    type: Number,
    required: true,
    min: 0
  },
  pickupAddress: {
    type: String,
    required: true
  },
  pickupDeadline: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['AVAILABLE', 'SOLD_OUT', 'EXPIRED'],
    default: 'AVAILABLE'
  }
}, { timestamps: true });
```

### Reservation

```js
const reservationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  business: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Business',
    required: true
  },
  foodListing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodListing',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: [
      'PENDING',
      'CONFIRMED',
      'CANCELLED',
      'READY_FOR_PICKUP',
      'COLLECTED'
    ],
    default: 'PENDING'
  }
}, { timestamps: true });
```




## 6. Run it locally

### Back end

Open a terminal in the project folder and navigate to the backend:

```bash
cd backend
```

Install the dependencies:

```bash
npm install
```

Create a `.env` file inside the `backend` folder by copying `.env.example`. Replace the placeholder values with your own configuration.

The backend requires the following environment variables:

| Variable | Description |
|---|---|
| `PORT` | The port used by the Express server. The default is `3000`. |
| `MONGODB_URI` | The MongoDB Atlas connection string used to connect to the database. |
| `JWT_SECRET` | A long, random secret used to sign and verify authentication tokens. |

Start the backend:

```bash
npm start
```

The API runs at:

`http://localhost:3000`

Health check endpoint:

`http://localhost:3000/api/health`

Expected response:

```json
{
  "status": "ok"
}
```

Authentication endpoints:

- `POST /api/auth/register` — Creates a new user account.
- `POST /api/auth/login` — Authenticates an existing user.

Food listing endpoints (use cases 2 and 3):

- `GET /api/food-listings` — Lists available food bundles. Optional filters: `search`, `category`, `maxPrice`, `location`.
- `GET /api/food-listings/:id` — Shows the details of one food bundle.
- `GET /api/food-listings/my` — Lists the logged-in business's food bundles. *(business)*
- `POST /api/food-listings` — Creates a food bundle. *(business)*
- `PUT /api/food-listings/:id` — Edits one of the business's food bundles. *(business)*
- `DELETE /api/food-listings/:id` — Deletes one of the business's food bundles. *(business)*

Reservation endpoints (use cases 3 and 4):

- `POST /api/reservations` — Reserves a food bundle. Body: `{ "foodListingId": "...", "quantity": 1 }`. *(customer)*
- `GET /api/reservations/my` — Lists the customer's reservations and their pickup status. *(customer)*
- `GET /api/reservations/incoming` — Lists reservations made on the business's bundles. *(business)*
- `PATCH /api/reservations/:id/status` — Updates a reservation's status. Body: `{ "status": "CONFIRMED" }`. Flow: `PENDING → CONFIRMED → READY_FOR_PICKUP → COLLECTED`; `PENDING` or `CONFIRMED` can be `CANCELLED`, which returns the quantity to the listing. *(business)*

Profile endpoints (use case 5):

- `GET /api/profile/user`, `PUT /api/profile/user`, `DELETE /api/profile/user` — View, update or delete the logged-in user's account.
- `GET /api/profile/business`, `PUT /api/profile/business`, `DELETE /api/profile/business` — View, create/update or delete the business profile. *(business)*

All endpoints except registration, login and browsing need the header `Authorization: Bearer <token>`. Endpoints marked *(business)* or *(customer)* only work for that account type, and business endpoints need a business profile first.

### Front end

Open a **second terminal** from the project root and navigate to the frontend:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite displays the local address in the terminal. By default, the frontend runs at:

`http://localhost:5173`

Open the displayed address in your browser to access Nema.

### Important

- The backend must be running while using the frontend authentication features.
- Never commit your actual `.env` file or expose your MongoDB connection string or JWT secret.
- The `backend/.env.example` file contains placeholder values and should be included in the repository.