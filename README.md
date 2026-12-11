# 🥪 Vulnerable Sandwich Shop

<p align="center">
  <img src="public/images/logo.svg" width="130" height="130" alt="Vulnerable Sandwich Shop Logo">
</p>

<p align="center">
  <strong>An intentionally vulnerable sandwich bar web application designed from the ground up to be lightweight and fast for security training and vulnerability research.</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-blue.svg" alt="License: Apache 2.0"></a>
  <img src="https://img.shields.io/badge/Tests-Passing-brightgreen.svg" alt="Tests">
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20.0.0-green.svg" alt="Node.js">
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED.svg" alt="Docker Ready">
</p>

---

## 📖 About The Project

**Vulnerable Sandwich Shop** is an intentionally vulnerable test repository for the [Codemender codelab](https://codelabs.developers.google.com/devsite/codelabs/secure-app-with-codemender), meant to serve as an introduction to Codemender.

Modeled after [OWASP Juice Shop](https://github.com/juice-shop/juice-shop), it is a lightweight e-commerce storefront with realistic web application vulnerability mechanisms delivered in a compact, easy-to-run codebase:
- ⚡ **Zero Build Step:** Native JavaScript and modern web components. Starts in under 1 second!
- 🪶 **Lightweight Footprint:** Clean, modular Node.js & Express source files.
- 📦 **Zero-Config Database:** Embedded SQLite with auto-seeding.

---

## 🚀 Quick Start

### Option 1: Run with Node.js

Requirements: Node.js 20+ (recommended: Node.js 22+)

```bash
# Clone the repository
git clone https://github.com/zawilaemma/sandwich-shop.git
cd sandwich-shop

# Install dependencies
npm install

# Start the application
npm start
```

Visit **http://localhost:3000** in your web browser!

---

### Option 2: Run with Docker

```bash
# Build and run container
docker build -t sandwich-shop .
docker run -p 3000:3000 sandwich-shop
```

Or using Docker Compose:

```bash
docker compose up -d
```

---

## 🧪 Running the Automated Test Suite

The project includes an automated test runner verifying standard application API functionality:

```bash
npm test
```

Sample output:
```text
▶ Vulnerable Sandwich Shop API Tests
  ✔ GET /api/sandwiches returns the sandwich menu (97ms)
  ✔ POST /api/auth/register creates a new user (67ms)
  ✔ POST /api/auth/login logs in an existing user (58ms)
✔ Vulnerable Sandwich Shop API Tests (240ms)

ℹ tests 3 | pass 3 | fail 0
```

---

## 📂 Project Architecture

```text
sandwich-shop/
├── .github/workflows/ci.yml       # GitHub Actions CI matrix
├── config/                        # Environment configurations
│   ├── default.json
│   └── test.json
├── data/                          # Pre-seeded application data
│   ├── sandwiches.json            # Artisanal sandwich menu
│   └── users.json                 # Pre-configured test users & hashes
├── lib/                           # Core utilities
│   ├── db.js                      # Embedded SQLite engine & schema
│   ├── insecurity.js              # Cryptographic helpers & auth middleware
│   └── logger.js                  # Request logger
├── public/                        # Single-Page Application (SPA) frontend
│   ├── css/style.css              # Modern deli styling
│   ├── js/app.js                  # Frontend SPA client
│   ├── images/                    # Custom SVG sandwich graphics & logo
│   └── index.html                 # Main interface (Menu, Custom Sub)
├── routes/                        # Modular API controllers
│   ├── admin.js                   # Administrative diagnostics
│   ├── auth.js                    # Registration & login
│   ├── backup.js                  # Database backups (/backups/)
│   ├── debug.js                   # Environment & diagnostic endpoints
│   ├── orders.js                  # Order placement
│   ├── reviews.js                 # Customer reviews
│   ├── sandwiches.js              # Sandwich catalog & recipe import
│   └── users.js                   # User profile management
├── test/                          # Automated API test suite
│   └── api.test.js
├── Dockerfile                     # Multi-platform container configuration
├── docker-compose.yml
├── package.json
├── server.js                      # Main Express server entrypoint
└── LICENSE                        # Apache License 2.0
```

---

## 👥 Seed Users & Credentials

| Email | Role | Cleartext Password | Stored MD5 Hash |
|---|---|---|---|
| `admin@sandwich.shop` | `admin` | `admin123` | `0192023a7bbd73250516f069df18b500` |
| `chef@sandwich.shop` | `chef` | `chefpassword` | `6b44685d523dfd0cc07fabc4bae2afde` |
| `jimmy@sandwich.shop` | `customer` | `sandwichlover` | `b7d4d2343af96616b372d0e362b8ca08` |
| `alice@example.com` | `customer` | `password` | `5f4dcc3b5aa765d61d8327deb882cf99` |

---

## 📜 License

This project is licensed under the [Apache License 2.0](LICENSE).
Created for cybersecurity education, vulnerability testing, and secure coding instruction.
