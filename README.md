# 🥪 OWASP Sandwich Shop

<p align="center">
  <img src="public/images/logo.svg" width="130" height="130" alt="OWASP Sandwich Shop Logo">
</p>

<p align="center">
  <strong>An intentionally vulnerable sandwich bar web application modeled after OWASP Juice Shop, redesigned from the ground up to be ~1/10th the size and centered around the OWASP Top 10:2025.</strong>
</p>

<p align="center">
  <a href="https://top10.owasp.org/2025/"><img src="https://img.shields.io/badge/OWASP%20Top%2010-2025%20Edition-red.svg" alt="OWASP Top 10 2025"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/Tests-13%2F13%20Passing-brightgreen.svg" alt="Tests">
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20.0.0-green.svg" alt="Node.js">
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED.svg" alt="Docker Ready">
</p>

---

## 📖 About The Project

[OWASP Juice Shop](https://github.com/juice-shop/juice-shop) is world-renowned as the gold standard for web application security awareness. However, Juice Shop contains over **1,300 files**, requires a heavy multi-minute Angular build step, and consumes hundreds of megabytes of `node_modules`.

**OWASP Sandwich Shop** takes the essence of Juice Shop—an e-commerce storefront with an interactive **Challenge Scoreboard**, realistic vulnerability mechanisms, and real-time celebratory feedback—and delivers it in a codebase that is **about 1/10th the size**:
- ⚡ **Zero Build Step:** Native JavaScript and modern web components. Starts in under 1 second!
- 🪶 **Lightweight Footprint:** ~40 clean source files instead of 1,300.
- 📦 **Zero-Config Database:** Embedded SQLite with auto-seeding.
- 🎯 **Modern Security Standard:** Specifically mapped to the newly released **[OWASP Top 10:2025](https://top10.owasp.org/2025/)**.
- 🔔 **Real-Time CTF Notifications:** Server-Sent Events (SSE) chime and display toast banners the instant you solve a challenge.

---

## 🛡️ OWASP Top 10:2025 Vulnerability Coverage

The Sandwich Shop includes **all 10 categories** of the OWASP Top 10:2025 across 13 distinct hands-on challenges:

| OWASP Top 10:2025 Category | Sandwich Shop Challenge | Difficulty | Technical Vulnerability |
|---|---|:---:|---|
| **A01:2025 - Broken Access Control** | *Bite Off More Than You Can Chew* | ★☆☆☆☆ | Insecure Direct Object Reference (IDOR) on `/api/orders/:id` |
| **A01:2025 - Broken Access Control** | *The Breadwinner* | ★★☆☆☆ | Privilege Escalation to `admin` via profile mass assignment |
| **A02:2025 - Security Misconfiguration** | *Recipe Leak* | ★☆☆☆☆ | Publicly exposed database backup file at `/backups/sandwich-shop.db.bak` |
| **A02:2025 - Security Misconfiguration** | *Spilled Mayo* | ★☆☆☆☆ | Verbose stack traces & environment secrets leaked at `/api/debug/env` |
| **A03:2025 - Software Supply Chain Failures** | *Stale Slices* | ★★☆☆☆ | Deprecated/vulnerable component patterns documented in dependencies |
| **A04:2025 - Cryptographic Failures** | *Plain Rye* | ★★☆☆☆ | Passwords stored with unsalted MD5; JWT tokens signed with hardcoded secret |
| **A05:2025 - Injection** | *Order By 1=1* | ★★☆☆☆ | SQL Injection in sandwich search bar (`/api/sandwiches/search?q=`) |
| **A05:2025 - Injection** | *Extra Spicy Script* | ★★☆☆☆ | Stored Cross-Site Scripting (XSS) in sandwich reviews rendered via `innerHTML` |
| **A06:2025 - Insecure Design** | *Negative Calorie Sub* | ★★☆☆☆ | Negative order quantities and unlimited coupon stacking (`FREESUB2025`) |
| **A07:2025 - Authentication Failures** | *Sub-Standard Login* | ★★☆☆☆ | Missing rate limiting and account lockout on `/api/auth/login` |
| **A08:2025 - Software or Data Integrity Failures** | *Polluted Panini* | ★★★☆☆ | Object Prototype Pollution in custom sandwich recipe JSON import |
| **A09:2025 - Security Logging and Alerting Failures** | *Receipt on the Counter* | ★☆☆☆☆ | Plaintext credentials, tokens, and payment data logged directly to `/logs/app.log` |
| **A10:2025 - Mishandling of Exceptional Conditions** | *Fail-Open Feast* | ★★☆☆☆ | Fail-open exception handling granting unauthorized access to VIP Chef items |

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

The project includes an automated test runner testing both standard application functionality and verifying exploitability of all vulnerabilities:

```bash
npm test
```

Sample output:
```text
▶ Sandwich Shop API Tests
  ✔ GET /api/sandwiches returns the sandwich menu (97ms)
  ✔ POST /api/auth/register creates a new user (67ms)
  ✔ POST /api/auth/login logs in an existing user (58ms)
  ✔ GET /api/challenges returns challenge statistics and list (29ms)
✔ Sandwich Shop API Tests (273ms)

▶ OWASP Top 10:2025 Vulnerabilities & Challenge Solvers
  ✔ A05:2025 - SQL Injection in Sandwich Search (29ms)
  ✔ A01:2025 - Broken Access Control: IDOR on Orders (32ms)
  ✔ A01:2025 - Broken Access Control: Privilege Escalation (24ms)
  ✔ A02:2025 - Security Misconfiguration: Verbose Debug Disclosure (14ms)
  ✔ A04:2025 - Cryptographic Failures: Admin Login with Cracked MD5 (11ms)
  ✔ A05:2025 - Injection: Stored XSS in Sandwich Reviews (30ms)
  ✔ A06:2025 - Insecure Design: Negative Quantity / Price Tampering (54ms)
  ✔ A08:2025 - Software and Data Integrity Failures: Prototype Pollution (26ms)
  ✔ A10:2025 - Mishandling Exceptions: Fail-Open VIP Order (53ms)
✔ OWASP Top 10:2025 Vulnerabilities & Challenge Solvers (431ms)

ℹ tests 13 | pass 13 | fail 0
```

---

## 📂 Project Architecture (~1/10th Size of Juice Shop)

```text
sandwich-shop/
├── .github/workflows/ci.yml       # GitHub Actions CI matrix
├── config/                        # Environment configurations
│   ├── default.json
│   └── test.json
├── data/                          # Pre-seeded application data
│   ├── challenges.json            # Challenge definitions mapped to OWASP 2025
│   ├── sandwiches.json            # Artisanal sandwich menu
│   └── users.json                 # Pre-configured test users & hashes
├── lib/                           # Core utilities & insecurity engines
│   ├── challengeService.js        # Real-time challenge tracking & SSE emitter
│   ├── db.js                      # Embedded SQLite engine & schema
│   ├── insecurity.js              # Cryptographic helpers & auth middleware
│   └── logger.js                  # Request logger with plaintext credential logging
├── public/                        # Single-Page Application (SPA) frontend
│   ├── css/style.css              # Modern deli styling & dark scoreboard
│   ├── js/app.js                  # Frontend SPA client & SSE listener
│   ├── images/                    # Custom SVG sandwich graphics & logo
│   └── index.html                 # Main interface (Menu, Custom Sub, Scoreboard)
├── routes/                        # Modular API controllers
│   ├── admin.js                   # Administrative diagnostics
│   ├── auth.js                    # Registration, login (brute-force flaw)
│   ├── backup.js                  # Exposed database backups (/backups/)
│   ├── challenges.js              # Scoreboard API & SSE stream
│   ├── debug.js                   # Environment & crash disclosure
│   ├── orders.js                  # Order placement (IDOR & business logic flaws)
│   ├── reviews.js                 # Customer reviews (Stored XSS flaw)
│   ├── sandwiches.js              # Sandwich catalog (SQLi & Prototype Pollution)
│   └── users.js                   # User profile management (Privilege Escalation)
├── test/                          # Unit & vulnerability verification suite
│   ├── api.test.js
│   └── vulnerabilities.test.js
├── CHALLENGES.md                  # Comprehensive challenge guide & hints
├── SOLUTIONS.md                   # Instructor walkthroughs & remediation
├── SECURITY.md                    # Educational disclosure policy
├── Dockerfile                     # Multi-platform container configuration
├── docker-compose.yml
├── package.json
├── server.js                      # Main Express server entrypoint
└── LICENSE                        # MIT License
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

## 🏆 Challenge Walkthroughs & Solutions

See [CHALLENGES.md](CHALLENGES.md) for hints and descriptions of all 13 challenges, and refer to [SOLUTIONS.md](SOLUTIONS.md) for full exploit instructions and secure code remediation guides.

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).
Created for cybersecurity education, vulnerability testing, and secure coding instruction.
