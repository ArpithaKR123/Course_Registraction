# Smart Registration Portal — PHP Cloud Hosting Guide

This folder contains a complete, standalone **HTML5 + CSS3 + JavaScript + jQuery 3.7.1 + PHP 8+** version of the Smart Registration Portal ready to deploy to any PHP-supported cloud hosting platform.

## Files Included

- `index.php` — Registration form with floating labels, icons, live completion indicator, photo upload preview, and confirmation modal.
- `register.php` — Server-side POST handler with CSRF verification, input validation, MIME image inspection, `password_hash()` encryption, unique Registration ID generation, and Post/Redirect/Get redirect.
- `success.php` — Separate Registration Success confirmation page showing the applicant profile card, Print button, and Back to Home link.
- `styles.css` — Modern blue, purple, and white glassmorphism stylesheet with responsive layout and `@media print` styling.
- `script.js` — jQuery client-side validation, password strength feedback, photo preview, Reset / Clear All controls, and confirmation dialog.

## Option 1: Local Testing (XAMPP / MAMP / PHP Built-in Server)

```bash
cd smart-registration-portal-php
php -S localhost:8000
```

Open `http://localhost:8000` in your browser.

## Option 2: Shared Hosting / cPanel / InfinityFree

1. Compress or upload all files directly into your `public_html/` folder (or a subfolder such as `public_html/register/`).
2. Confirm PHP version is **PHP 8.0 or higher** inside cPanel → MultiPHP Manager.
3. Verify the `fileinfo` PHP extension is enabled so uploaded profile photos are MIME-verified safely.
4. Visit `https://your-domain.com/` to test the full registration flow.

## Option 3: Docker / Cloud Container Hosting (Render, Railway, Fly.io)

Add this `Dockerfile` in the same folder:

```dockerfile
FROM php:8.2-apache
COPY . /var/www/html/
EXPOSE 80
```

Deploy the repository to Render or Railway — the portal serves automatically on port 80.
