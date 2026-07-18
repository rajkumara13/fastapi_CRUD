# E-Commerce Product Management System

A full-stack product management web application. The application features a FastAPI backend backed by a MySQL database and a modern React frontend built with Vite.

## Project Structure

```text
E-Commerce Product Management API/
├── backend/          # FastAPI Python application
│   ├── main.py       # API routes and CORS configuration
│   ├── database.py   # Database engine and session configuration
│   └── ...
└── frontend/         # React SPA application (Vite + Axios)
    ├── src/
    │   ├── App.jsx   # Core inventory page and API integrations
    │   └── ...
    └── vite.config.js # Frontend development server settings
```

---

## Getting Started

### 1. Database Setup
Make sure you have a MySQL server running locally.
- Create a database named `ecommerce_db`:
  ```sql
  CREATE DATABASE ecommerce_db;
  ```
- Make sure the database credentials in `backend/database.py` match your local MySQL configuration:
  ```python
  db_url = "mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/ecommerce_db"
  ```

---

### 2. Backend Setup & Run
Navigate to the `backend/` directory:

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
2. **Run the FastAPI server:**
   ```bash
   uvicorn main:app --reload
   ```
   The backend will start running on **`http://localhost:8000`**.

---

### 3. Frontend Setup & Run
Navigate to the `frontend/` directory:

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Run the development server:**
   ```bash
   npm run dev
   ```
   The frontend will start running on **`http://localhost:3000`** (which matches the backend's allowed CORS origin config).

---

## API Endpoints

- **`GET /get_all_products`** - Fetch all products.
- **`GET /get_particular_product/{id}`** - Fetch a single product specifications by ID.
- **`POST /add_product`** - Add a new product (expects JSON request body).
- **`PUT /update_product?id={id}`** - Update product details.
- **`DELETE /delete/{id}`** - Remove a product by ID.
