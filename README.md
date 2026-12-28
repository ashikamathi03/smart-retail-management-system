# Smart Retail Management System

A web-based Smart Retail Management System designed to simplify retail store operations through centralized product management, inventory tracking, customer management, sales and billing, supplier management, employee management, expiry monitoring, reports, and AI-assisted retail insights.

## Project Overview

The Smart Retail Management System helps retail businesses manage their daily operations through a centralized web application.

It provides role-based access for Administrators and Employees, allowing users to access features according to their assigned permissions.

The system also includes an AI Assistant that provides retail-related insights and recommendations based on available business data.

## Key Features

### 1. Dashboard
- View total products.
- Monitor daily and monthly revenue.
- Track low-stock products.
- View important retail business information.

### 2. AI Assistant
- Generate retail business insights.
- Identify low-stock products.
- Provide inventory-related recommendations.
- Analyze sales performance.
- Assist with retail management queries.

### 3. Product Management
- Add new products.
- View product details.
- Update product information.
- Delete products.
- Manage product categories, pricing, quantity, suppliers, and expiry dates.

### 4. Customer Management
- Add new customers.
- View customer information.
- Update customer details.
- Delete customer records.

### 5. Sales and Billing
- Create sales transactions.
- Generate customer bills.
- Apply discounts with validation.
- Maintain sales records.

### 6. Inventory Management
- Monitor available stock.
- Track inventory quantities.
- Identify low-stock products.
- Support stock management and restocking.

### 7. Supplier Management
- Add and manage supplier details.
- View supplier information.
- Update supplier records.

### 8. Employee Management
- Manage employee information.
- Support role-based access.
- Restrict administrative operations based on user permissions.

### 9. Expiry Management
- Track product expiry dates.
- Identify products approaching expiry.
- Monitor expired products.

### 10. Reports
- View sales-related reports.
- Monitor inventory information.
- Review business performance.

## Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- React Markdown
- Remark GFM

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

### AI Integration
- Google Gemini API
- @google/genai

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Postman
- MongoDB Atlas

## User Roles and Permissions

### Administrator
- Access all application modules.
- Manage products and inventory.
- Manage customers and sales.
- Manage suppliers and employees.
- Access reports and AI Assistant.
- Perform administrative operations.

### Employee
- Access Dashboard and AI Assistant.
- View product and inventory information.
- Manage customer records.
- Perform permitted sales and billing operations.
- View reports and expiry information.
- Access supplier and employee information with restricted permissions.

Administrative operations are restricted according to the assigned user role.

## Installation and Setup

### Prerequisites

Make sure the following software and accounts are available:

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

Navigate to the backend folder:

```bash
cd backend
```

Install the backend dependencies:

```bash
npm install
```

Create a `.env` file inside the `backend` folder.

Add the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_private_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model
```

**MongoDB Configuration**

1. Create or access your MongoDB Atlas account.
2. Create a database and database user.
3. Configure Network Access to allow your testing machine to connect.
4. Obtain your MongoDB connection string.
5. Replace the `MONGO_URI` placeholder with your actual connection string.
6. Replace the other placeholders with the required credentials.

Keep all credentials private. Never upload your actual `.env` file to GitHub.

Start the backend server:

```bash
node server.js
```

Backend API:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open a second terminal from the project root.

Navigate to the frontend folder:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Axios and other required frontend packages are included in the project's dependency configuration.

Start the React application:

```bash
npm start
```

Frontend application:

```text
http://localhost:3000
```

Keep both backend and frontend servers running while using the application.

## Login and Registration

- Employee accounts can be created through the registration functionality, when enabled.
- Administrator accounts are managed separately.
- Users must log in with valid credentials to access protected application features.
- Access to modules and operations is controlled through role-based authorization.

## Testing

The application has undergone local development testing, including:

- Backend API testing using Postman.
- Admin and Employee authentication verification.
- Protected API testing with missing and invalid tokens.
- Role-based authorization testing.
- CRUD operation testing across supported modules.
- Frontend functionality verification.
- Inventory and restocking checks.
- Sales and billing workflow checks.

Manual QA testing and further validation are ongoing.

### QA Testing Instructions

1. Clone the latest project repository.
2. Install backend and frontend dependencies.
3. Configure the backend `.env` file.
4. Start the backend server on port 5000.
5. Start the frontend application on port 3000.
6. Log in using valid test credentials.
7. Verify the available modules and their functionality.
8. Record actual test results and attach screenshots for identified issues.

Dashboard, product management, inventory, billing, reports, and other modules should be marked as tested only after actual QA validation.

## Security Notes

- Never commit `.env` files, API keys, database credentials, or access tokens to GitHub.
- Keep MongoDB credentials and JWT secrets private.
- Keep Gemini API credentials on the backend.
- Use environment variables for sensitive configuration.
- Authentication and authorization are implemented using JWT.
- Passwords are protected using bcryptjs.
- Role-based access controls restrict administrative operations.
- Additional security hardening is required before production deployment.

## Project Structure

```text
smart-retail-management-system/
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   ├── server.js
│   └── .env
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── App.js
│   │   ├── App.css
│   │   └── api.js
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

*Note: The structure above represents the main project organization. Individual folders and files may vary with the repository version.*

## Future Enhancements

- Advanced sales forecasting.
- Improved inventory demand prediction.
- Customer purchase behavior analysis.
- Enhanced dashboard visualizations.
- Additional AI-powered retail recommendations.
- Production deployment and monitoring.
- Expanded automated testing.

## Repository

GitHub: https://github.com/ashikamathi03/smart-retail-management-system

## Project Status

**Development:** Completed

**Local Testing:** Performed

**Manual QA Validation:** In Progress

**Deployment:** Pending

