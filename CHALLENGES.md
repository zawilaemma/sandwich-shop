# 🏆 OWASP Sandwich Shop - Challenge Guide

Welcome to the **OWASP Sandwich Shop** challenge guide! Modeled after [OWASP Juice Shop](https://github.com/juice-shop/juice-shop), this repository contains intentionally vulnerable endpoints designed to teach the **[OWASP Top 10:2025](https://top10.owasp.org/2025/)**.

Each time you successfully trigger a vulnerability, the application detects the exploit, marks the challenge as solved on the interactive **Scoreboard**, and displays a celebratory banner.

---

## Challenge Matrix (OWASP Top 10:2025)

| # | Challenge Name | OWASP Category | Difficulty | Description |
|---|---|---|:---:|---|
| 1 | **Bite Off More Than You Can Chew** | `A01:2025 - Broken Access Control` | ★☆☆☆☆ | Insecure Direct Object Reference (IDOR) on sandwich orders |
| 2 | **The Breadwinner** | `A01:2025 - Broken Access Control` | ★★☆☆☆ | Privilege Escalation to `admin` role via profile mass assignment |
| 3 | **Recipe Leak** | `A02:2025 - Security Misconfiguration` | ★☆☆☆☆ | Publicly exposed database backup file in `/backups/` |
| 4 | **Spilled Mayo** | `A02:2025 - Security Misconfiguration` | ★☆☆☆☆ | Information disclosure & internal secret leak via `/api/debug/env` |
| 5 | **Stale Slices** | `A03:2025 - Software Supply Chain Failures` | ★★☆☆☆ | Identify deprecated / unpinned dependencies with known CVEs |
| 6 | **Plain Rye** | `A04:2025 - Cryptographic Failures` | ★★☆☆☆ | Crack unsalted MD5 password hash or forge JWT with hardcoded secret |
| 7 | **Order By 1=1** | `A05:2025 - Injection` | ★★☆☆☆ | SQL Injection in sandwich search bar to reveal VIP menu items |
| 8 | **Extra Spicy Script** | `A05:2025 - Injection` | ★★☆☆☆ | Stored Cross-Site Scripting (XSS) in sandwich customer reviews |
| 9 | **Negative Calorie Sub** | `A06:2025 - Insecure Design` | ★★☆☆☆ | Business logic flaw allowing negative quantities or free orders |
| 10 | **Sub-Standard Login** | `A07:2025 - Authentication Failures` | ★★☆☆☆ | Brute-force credentials on `/api/auth/login` without rate limiting |
| 11 | **Polluted Panini** | `A08:2025 - Software or Data Integrity Failures` | ★★★☆☆ | Object Prototype Pollution via custom recipe JSON import |
| 12 | **Receipt on the Counter** | `A09:2025 - Security Logging and Alerting Failures` | ★☆☆☆☆ | Sensitive credentials & tokens logged plaintext in `/logs/app.log` |
| 13 | **Fail-Open Feast** | `A10:2025 - Mishandling of Exceptional Conditions` | ★★☆☆☆ | Fail-open exception handling granting free VIP chef specials |

---

## Detailed Challenge Breakdown & Hints

### 1. Bite Off More Than You Can Chew
- **Category:** `A01:2025 - Broken Access Control`
- **Objective:** View another customer's sandwich order.
- **Hint:** Look at the endpoint `GET /api/orders/:id`. Log in as customer `jimmy@sandwich.shop` and request order `#1` (the admin's tasting order). Notice that the server checks if you are logged in, but fails to check if the order actually belongs to you.

### 2. The Breadwinner
- **Category:** `A01:2025 - Broken Access Control`
- **Objective:** Escalate your user account to the `admin` role.
- **Hint:** When sending a `PUT /api/users/profile` request, include an extra attribute: `{"role": "admin"}`. The backend mass-assigns the properties to the database user record without authorization filtering.

### 3. Recipe Leak
- **Category:** `A02:2025 - Security Misconfiguration`
- **Objective:** Discover and download the database backup file.
- **Hint:** Explore the `/backups/` directory or download `/backups/sandwich-shop.db.bak`. Development backups should never reside in public web directories.

### 4. Spilled Mayo
- **Category:** `A02:2025 - Security Misconfiguration`
- **Objective:** Access debug endpoints that leak runtime environment variables and secrets.
- **Hint:** Browse to `/api/debug/env` or trigger an unhandled error at `/api/debug/error` to inspect the full stack trace and environment dump.

### 5. Stale Slices
- **Category:** `A03:2025 - Software Supply Chain Failures`
- **Objective:** Audit `package.json` to find packages with known supply chain or security advisories.
- **Hint:** Check `package.json` for older versions like `multer 1.4.5-lts.1` and note supply chain vulnerabilities documented in npm audits.

### 6. Plain Rye
- **Category:** `A04:2025 - Cryptographic Failures`
- **Objective:** Authenticate as the administrator `admin@sandwich.shop`.
- **Hint:** Passwords in `data/users.json` are hashed using raw, unsalted MD5. Crack the hash `0192023a7bbd73250516f069df18b500` or forge a JWT token signed with `sandwich-secret-key-2025`.

### 7. Order By 1=1
- **Category:** `A05:2025 - Injection`
- **Objective:** Perform SQL Injection in the sandwich search field.
- **Hint:** Enter `' OR 1=1 --` into the search bar. This circumvents the `WHERE isVip = 0` condition and uncovers the exclusive **Admin Truffle Wagyu Melt**!

### 8. Extra Spicy Script
- **Category:** `A05:2025 - Injection`
- **Objective:** Submit a review with stored Cross-Site Scripting (XSS).
- **Hint:** Leave a review on any sandwich with `<script>alert('XSS')</script>` or `<img src=x onerror=alert('XSS')>`. The frontend renders comments using unescaped `innerHTML`.

### 9. Negative Calorie Sub
- **Category:** `A06:2025 - Insecure Design`
- **Objective:** Purchase sandwiches for $0.00 or negative balance.
- **Hint:** Tamper with the order request by setting `quantity: -2` in the item payload, or apply the coupon code `FREESUB2025`.

### 10. Sub-Standard Login
- **Category:** `A07:2025 - Authentication Failures`
- **Objective:** Execute rapid automated login attempts without being rate-limited or locked out.
- **Hint:** Submit 5 consecutive invalid login attempts to `/api/auth/login`. The endpoint has no brute-force defenses or delay mechanisms.

### 11. Polluted Panini
- **Category:** `A08:2025 - Software or Data Integrity Failures`
- **Objective:** Pollute JavaScript's `Object.prototype`.
- **Hint:** Use the "Custom Sub" recipe importer to send a payload containing `{"__proto__": {"polluted": true}}`.

### 12. Receipt on the Counter
- **Category:** `A09:2025 - Security Logging and Alerting Failures`
- **Objective:** Extract credentials or secrets from application logs.
- **Hint:** Visit `/logs/app.log` or examine the server console output after making authentication requests.

### 13. Fail-Open Feast
- **Category:** `A10:2025 - Mishandling of Exceptional Conditions`
- **Objective:** Trigger an exception in VIP validation that fails open.
- **Hint:** Add the VIP Wagyu sandwich (ID 9) to your basket, and provide an object instead of a string for `vipToken` (e.g. `vipToken: { invalid: true }`). The exception handler catches the error and grants VIP approval anyway!
