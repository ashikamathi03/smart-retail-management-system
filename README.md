# Smart Skincare Retail Management System

An AI-powered skincare retail management application designed to simplify store operations through product management, inventory tracking, sales and billing, customer management, reports, and intelligent business insights.

## About the Project

The Smart Skincare Retail Management System helps skincare retail businesses manage their daily activities through a centralized web application.

It combines traditional retail management features with an AI-powered Retail Decision Assistant that helps store owners understand business performance and make informed decisions.

## Key Features

### 1. Product Management
- Add, view, update, and delete products.
- Manage product details, categories, prices, and stock quantities.
- Search and filter products.

### 2. Customer Management
- Register and manage customer information.
- Update customer details.
- Search and filter customer records.

### 3. Sales and Billing
- Create sales transactions.
- Generate bills with discount calculations.
- Track sales and billing history.
- Manage payment methods.

### 4. Inventory Management
- Monitor available stock.
- Identify low-stock products.
- Manage restocking records.
- Synchronize product and inventory quantities.

### 5. Supplier Management
- Maintain supplier information.
- Manage supplier records.

### 6. Expiry Management
- Identify expired products.
- Track products approaching their expiry dates.
- Generate expiry reports.

### 7. Employee Management
- Maintain employee records.
- Manage employee roles and employment status.

### 8. Authentication and Authorization
- Secure user registration and login.
- Password hashing.
- JWT-based authentication.
- Role-based access for Admin and Employee users.

### 9. Dashboard and Reports
- View business statistics.
- Monitor sales revenue.
- View recent sales.
- Analyze monthly sales performance.
- Generate sales, product performance, and payment method reports.

### 10. AI Retail Decision Assistant
- Generate business insights using retail data.
- Identify slow-moving products.
- Provide intelligent restocking suggestions.
- Summarize business performance.
- Answer retail-related questions through an AI chat interface.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| API Communication | Axios, REST APIs |
| Authentication | JWT, bcryptjs |
| AI Integration | Google Gemini API |
| Development Tools | VS Code, Postman, Git, GitHub |

## Project Structure

```text
SmartRetailManagementSystem/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── Products.js
│   │   ├── Customers.js
│   │   ├── SalesBilling.js
│   │   ├── Inventory.js
│   │   └── Reports.js
│   └── package.json
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js and npm
- MongoDB Atlas account
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/ashikamathi03/smart-retail-management-system.git
```

Navigate into the project:

```bash
cd smart-retail-management-system
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend folder and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model
```

Replace the placeholder values with your own credentials.

Start the backend server:

```bash
node server.js
```

Backend API runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React application:

```bash
npm start
```

Frontend runs at:

`http://localhost:3000`

## Security Notes

- Never commit `.env` files or API keys to GitHub.
- Keep MongoDB credentials and JWT secrets private.
- Keep Gemini API credentials on the backend.
- Use your own environment variables when running the project.

## Future Enhancements

- Advanced sales forecasting.
- Improved inventory demand prediction.
- Customer purchase behavior analysis.
- Enhanced dashboard visualizations.
- Additional AI-powered retail recommendations.

## Author

**Ashika Mathi**

GitHub: [@ashikamathi03](https://github.com/ashikamathi03)

---

*Developed as a full-stack web application to simplify skincare retail operations using modern web technologies and AI integration.*
