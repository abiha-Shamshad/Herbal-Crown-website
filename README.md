# Herbal Crown Website

A premium e-commerce website for herbal hair care products.

## Project Structure

- `assets/images/`: Logos, hero backgrounds, and product images.
- `scripts/`: Utility scripts for database initialization and testing.
- `server.js`: Express backend server.
- `script.js`: Frontend logic and cart functionality.
- `style.css`: Premium glassmorphism design system.
- `index.html`, `products.html`, etc.: Website pages.

## Getting Started

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Initialize Database:**
    ```bash
    node scripts/init_db.js
    ```

3.  **Run the Server:**
    ```bash
    npm start
    ```
    The website will be available at `http://localhost:3000`.

## Features

- Responsive design with glassmorphism aesthetics.
- Dynamic product loading from SQLite database.
- Fully functional shopping cart.
- Order placement and messaging system.
