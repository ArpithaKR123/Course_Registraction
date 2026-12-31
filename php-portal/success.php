<?php
declare(strict_types=1);
session_start();

$record = $_SESSION['registration_success'] ?? null;
if (!$record) {
    header('Location: index.php');
    exit;
}

function e(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

$initials = '';
foreach (array_slice(preg_split('/\s+/', trim($record['fullName'])) ?: [], 0, 2) as $part) {
    $initials .= strtoupper(substr($part, 0, 1));
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Registration Completed — <?= e($record['registrationId']) ?></title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="site-header no-print">
    <div class="container header-inner">
      <a href="index.php" class="brand">
        <span class="brand-mark" aria-hidden="true">S</span>
        <span class="brand-name">Smart Registration Portal</span>
      </a>
      <a href="index.php" class="btn btn-secondary btn-sm">Back to Home</a>
    </div>
  </header>

  <main class="container page-main">
    <section class="success-banner">
      <div class="check-badge" aria-hidden="true">
        <svg viewBox="0 0 52 52" width="52" height="52">
          <circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" stroke-width="3" />
          <path fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" d="M15 27l7 7 15-16" />
        </svg>
      </div>
      <h1>Registration Completed Successfully!</h1>
      <p>Your application has been verified and recorded. Save your unique registration ID for future reference.</p>
    </section>

    <article class="glass-card profile-card print-card">
      <div class="profile-top">
        <div class="profile-identity">
          <?php if (!empty($record['photoDataUrl'])): ?>
            <img src="<?= e($record['photoDataUrl']) ?>" alt="Applicant Profile Photo" class="profile-avatar" />
          <?php else: ?>
            <div class="profile-avatar avatar-fallback"><?= e($initials ?: 'SR') ?></div>
          <?php endif; ?>
          <div>
            <h2><?= e($record['fullName']) ?></h2>
            <p class="profile-course"><?= e($record['course']) ?></p>
            <p class="profile-id mono">Registration ID: <?= e($record['registrationId']) ?></p>
          </div>
        </div>
        <div class="profile-meta">
          <span class="meta-label">Submitted On</span>
          <strong><?= e($record['submittedAt']) ?></strong>
        </div>
      </div>

      <dl class="detail-grid">
        <div><dt>Date of Birth</dt><dd><?= e($record['dob']) ?></dd></div>
        <div><dt>Gender</dt><dd><?= e($record['gender']) ?></dd></div>
        <div><dt>Email Address</dt><dd><?= e($record['email']) ?></dd></div>
        <div><dt>Mobile Number</dt><dd class="mono"><?= e($record['mobile']) ?></dd></div>
        <div><dt>Street Address</dt><dd><?= e($record['address']) ?></dd></div>
        <div><dt>City &amp; State</dt><dd><?= e($record['city'] . ', ' . $record['state']) ?></dd></div>
        <div><dt>PIN Code</dt><dd class="mono"><?= e($record['pinCode']) ?></dd></div>
        <div><dt>Educational Qualification</dt><dd><?= e($record['qualification']) ?></dd></div>
        <div><dt>Selected Course</dt><dd><?= e($record['course']) ?></dd></div>
        <div><dt>Account Security</dt><dd>Password encrypted and protected</dd></div>
      </dl>

      <div class="success-actions no-print">
        <button type="button" class="btn btn-primary" onclick="window.print()">Print Registration</button>
        <a href="index.php" class="btn btn-secondary">Back to Home</a>
      </div>
    </article>
  </main>

  <footer class="site-footer no-print">
    <p>&copy; <?= date('Y') ?> Smart Registration Portal. All rights reserved.</p>
  </footer>
</body>
</html>
