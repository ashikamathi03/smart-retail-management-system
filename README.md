# Smart Retail Management System

An AI-powered retail management application designed to simplify store operations through product management, inventory tracking, sales and billing, customer management, reporting, and intelligent business insights.

## About the Project

The **Smart Retail Management System** is a full-stack web application that helps retail businesses manage their daily operations through a centralized platform.

It combines essential retail management features with an AI-powered Retail Decision Assistant to help business owners understand performance, monitor inventory, and make informed decisions.

## Key Features

### 1. Product Management
- Add, view, update, and delete products.
- Manage product details, categories, prices, and stock quantities.
- Search and filter products.
- Admin-only product modification.

### 2. Customer Management
- Register and manage customer information.
- Update and delete customer records.
- Search and retrieve customer details.

### 3. Sales and Billing
- Create sales transactions.
- Generate bills with discount calculations.
- Track sales and billing history.
- Support Cash, UPI, and Card payment methods.

### 4. Inventory Management
- Monitor available stock.
- Identify low-stock products.
- Manage restocking records.
- Synchronize product and inventory quantities.
- Restrict inventory modification to Admin users.

### 5. Supplier Management
- Add and maintain supplier information.
- Update and delete supplier records.
- View supplier details.

### 6. Expiry Management
- Identify expired products.
- Track products approaching their expiry dates.
- View expiry-related information.

### 7. Employee Management
- Maintain employee records.
- Manage employee roles and employment status.
- Restrict employee record modifications to Admin users.

### 8. Authentication and Authorization
- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected backend API routes.
- Role-based access control for Admin and Employee users.
- Active and inactive account validation.

### 9. Dashboard and Reports
- View business statistics.
- Monitor sales revenue and recent transactions.
- Analyze monthly sales performance.
- Generate sales and product performance reports.
- Analyze payment methods.

### 10. AI Retail Decision Assistant
- Generate business insights using retail data.
- Identify slow-moving products.
- Provide intelligent restocking suggestions.
- Summarize business performance.
- Answer retail-related questions through an AI chat interface.

## User Roles and Permissions

| Feature | Admin | Employee |
|---|---|---|
| Dashboard | View | View |
| Products | Full access | View |
| Customers | Full access | Full access |
| Sales and Billing | Full access | Full access |
| Inventory | Full access | View |
| Suppliers | Full access | View |
| Employees | Full access | View |
| Reports | View | View |
| AI Assistant | Access | Access |
| Expiry Management | View | View |

**Note:** Public registration creates Employee accounts. Admin accounts must be provisioned separately.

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
│   │   ├── Login.js
│   │   ├── Products.js
│   │   ├── Customers.js
│   │   ├── SalesBilling.js
│   │   ├── Inventory.js
│   │   ├── Reports.js
│   │   ├── Suppliers.js
│   │   ├── Employees.js
│   │   ├── Expiry.js
│   │   └── api.js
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
- Git
- MongoDB Atlas account
- Visual Studio Code (recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/ashikamathi03/smart-retail-management-system.git
```

Navigate into the project directory:

```bash
cd smart-retail-management-system
```

### 2. Backend Setup

Open a terminal and navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `backend` folder and configure the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_private_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model
```

Replace the placeholder values with your own configuration and credentials.

Start the backend server:

```bash
node server.js
```

Backend API:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open a second terminal and navigate to the frontend folder from the project root:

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

Frontend application:

```text
http://localhost:3000
```

Keep both the backend and frontend servers running while using the application.

## Testing

The application has undergone local development testing, including:

- Backend API testing using Postman.
- Admin and Employee login verification.
- Protected API testing with missing and invalid tokens.
- Role-based authorization testing.
- CRUD operation testing across supported modules.
- Frontend functionality verification.
- Inventory and restocking checks.
- Sales and billing workflow checks.

Additional testing and security validation are part of the ongoing development process.

## Security Notes

- Never commit `.env` files, API keys, database credentials, or access tokens to GitHub.
- Keep MongoDB credentials and JWT secrets private.
- Keep Gemini API credentials on the backend.
- Use your own environment variables when running the project.
- Authentication and authorization are implemented, but additional security hardening is required before production deployment.

## Future Enhancements

- Advanced sales forecasting.
- Improved inventory demand prediction.
- Customer purchase behavior analysis.
- Enhanced dashboard visualizations.
- Additional AI-powered retail recommendations.
- Production deployment and monitoring.
- Expanded automated testing.

## Author

**Ashika Mathi**

GitHub: [@ashikamathi03](https://github.com/ashikamathi03)

## Project Repository

[Smart Retail Management System – GitHub](https://github.com/ashikamathi03/smart-retail-management-system)
