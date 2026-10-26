# Security Policy

## ⚠️ Educational Security Notice
**OWASP Sandwich Shop** is an **intentionally vulnerable** web application designed exclusively for educational purposes, security training, capturing the flag (CTF), and defensive development demonstrations.

Please **DO NOT** deploy this application to public, internet-accessible production servers or expose it to untrusted networks without network isolation.

---

## Intended Scope
All vulnerabilities described in [CHALLENGES.md](CHALLENGES.md) and mapped to the **OWASP Top 10:2025** are intentional features of the learning platform:
- `A01:2025 - Broken Access Control` (IDOR, Privilege Escalation)
- `A02:2025 - Security Misconfiguration` (Exposed backups, verbose stack traces)
- `A03:2025 - Software Supply Chain Failures` (Unpinned & legacy dependencies)
- `A04:2025 - Cryptographic Failures` (Unsalted MD5, hardcoded JWT secret)
- `A05:2025 - Injection` (SQL Injection, Stored & Reflected XSS)
- `A06:2025 - Insecure Design` (Business logic price manipulation, coupon stacking)
- `A07:2025 - Authentication Failures` (Missing rate limiting, brute force)
- `A08:2025 - Software or Data Integrity Failures` (Object Prototype Pollution)
- `A09:2025 - Security Logging and Alerting Failures` (Sensitive plaintext logging)
- `A10:2025 - Mishandling of Exceptional Conditions` (Fail-open error handling)

---

## Reporting Unintended Vulnerabilities
If you discover a vulnerability that breaks the host machine or affects developer tooling outside the sandbox container:
1. Please open an issue on GitHub or email the maintainer.
2. Provide a proof of concept demonstrating the impact outside the simulated sandbox.
