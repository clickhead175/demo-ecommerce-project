Fake Store — MERN (demo)

This is a small portfolio-ready fake ecommerce application. It includes a minimal Express API (server) and a React + Vite frontend (client). The app is for demo/portfolio use only and does not process real payments.

Structure
- `server/` — Node + Express API serving product data and a fake orders endpoint.
- `client/` — React app built with Vite. Shows product list, product details, cart, and a demo checkout.

Quick start (Windows PowerShell)

1) Install dependencies for server and client

	cd .\server; npm install; cd ..\client; npm install

2) Start the server (runs on port 5000)

	cd .\server; npm run dev

3) Start the client (runs on port 3000)

	cd .\client; npm run dev

Open `http://localhost:3000` in your browser. The frontend expects the API at `http://localhost:5000`.

Notes
- This is a demo project intended for showcasing in a portfolio. Product data is stored in `server/data/products.json`.
- You can customize products or add images. No authentication or payment integration is included on purpose.
