<?php
declare(strict_types=1);
session_start();

// Generate CSRF token for secure form submission
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

$errors = $_SESSION['form_errors'] ?? [];
$old = $_SESSION['form_old'] ?? [];
unset($_SESSION['form_errors'], $_SESSION['form_old']);

function old(string $key, array $old): string {
    return htmlspecialchars((string)($old[$key] ?? ''), ENT_QUOTES, 'UTF-8');
}

$courses = [
    'Computer Science & Artificial Intelligence',
    'Full-Stack Web Engineering',
    'Data Analytics & Cloud Computing',
    'Cybersecurity & Network Defense',
    'Human-Computer Interaction & Product Design',
    'Business Informatics & Digital Operations',
];

$qualifications = [
    'High School / Secondary (12th)',
    'Diploma / Associate Degree',
    "Bachelor's Degree (B.Tech / B.Sc / B.A / B.Com)",
    "Master's Degree (M.Tech / M.Sc / MBA / M.A)",
    'Doctorate / Ph.D.',
    'Other Qualification',
];
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Smart Registration Portal</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="styles.css" />
  <script src="https://code.jquery.com/jquery-3.7.1.min.js" integrity="sha256-/JqT3SQfawRcv/BIHPThkBvs0OEvtFFmqPF/lYI/Cxo=" crossorigin="anonymous"></script>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a href="index.php" class="brand">
        <span class="brand-mark" aria-hidden="true">S</span>
        <span class="brand-name">Smart Registration Portal</span>
      </a>
      <nav class="site-nav" aria-label="Main Navigation">
        <a href="index.php">Registration Form</a>
        <a href="#personal-section">Personal</a>
        <a href="#contact-section">Contact</a>
        <a href="#academic-section">Academic</a>
      </nav>
      <a href="#registrationForm" class="btn btn-primary btn-sm">Apply Now</a>
    </div>
  </header>

  <main class="container page-main">
    <section class="intro-block">
      <h1>Online Application &amp; Registration</h1>
      <p>Complete your personal, contact, and academic information below to generate your verified registration confirmation card.</p>
    </section>

    <div class="glass-card progress-card" aria-live="polite">
      <div class="progress-head">
        <span class="progress-title">Form Completion</span>
        <span id="progressPercent" class="progress-value mono">0%</span>
      </div>
      <div class="progress-track">
        <div id="progressBar" class="progress-fill" style="width: 0%"></div>
      </div>
    </div>

    <?php if (!empty($errors)): ?>
      <div class="alert-error" role="alert">
        <strong>Please correct the highlighted fields:</strong>
        <ul>
          <?php foreach ($errors as $msg): ?>
            <li><?= htmlspecialchars($msg, ENT_QUOTES, 'UTF-8') ?></li>
          <?php endforeach; ?>
        </ul>
      </div>
    <?php endif; ?>

    <form id="registrationForm" action="register.php" method="POST" enctype="multipart/form-data" novalidate>
      <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8') ?>" />

      <section id="personal-section" class="glass-card form-section">
        <h2>01. Personal Information</h2>
        <div class="grid-2">
          <div class="field floating">
            <input type="text" id="fullName" name="fullName" placeholder=" " required value="<?= old('fullName', $old) ?>" />
            <label for="fullName">Full Name *</label>
            <small class="error-msg" data-for="fullName"></small>
          </div>
          <div class="field floating">
            <input type="date" id="dob" name="dob" placeholder=" " required value="<?= old('dob', $old) ?>" />
            <label for="dob">Date of Birth *</label>
            <small class="error-msg" data-for="dob"></small>
          </div>
        </div>

        <div class="grid-2">
          <div class="field">
            <span class="group-label">Gender *</span>
            <div class="radio-row">
              <?php foreach (['Male', 'Female', 'Other'] as $g): ?>
                <label class="radio-option">
                  <input type="radio" name="gender" value="<?= $g ?>" <?= (($old['gender'] ?? '') === $g) ? 'checked' : '' ?> required />
                  <span><?= $g ?></span>
                </label>
              <?php endforeach; ?>
            </div>
            <small class="error-msg" data-for="gender"></small>
          </div>

          <div class="field">
            <label class="group-label" for="photo">Profile Photo (PNG / JPG / WEBP, max 2 MB)</label>
            <div class="photo-row">
              <div id="photoPreview" class="photo-preview">Photo</div>
              <div class="photo-controls">
                <input type="file" id="photo" name="photo" accept="image/png,image/jpeg,image/webp" />
                <button type="button" id="removePhotoBtn" class="btn-link" style="display:none;">Remove Photo</button>
              </div>
            </div>
            <small class="error-msg" data-for="photo"></small>
          </div>
        </div>
      </section>

      <section id="contact-section" class="glass-card form-section">
        <h2>02. Contact &amp; Address Details</h2>
        <div class="grid-2">
          <div class="field floating">
            <input type="email" id="email" name="email" placeholder=" " required value="<?= old('email', $old) ?>" />
            <label for="email">Email Address *</label>
            <small class="error-msg" data-for="email"></small>
          </div>
          <div class="field floating">
            <input type="tel" id="mobile" name="mobile" placeholder=" " required value="<?= old('mobile', $old) ?>" />
            <label for="mobile">Mobile Number *</label>
            <small class="error-msg" data-for="mobile"></small>
          </div>
        </div>

        <div class="field floating">
          <textarea id="address" name="address" rows="2" placeholder=" " required><?= old('address', $old) ?></textarea>
          <label for="address">Street Address *</label>
          <small class="error-msg" data-for="address"></small>
        </div>

        <div class="grid-3">
          <div class="field floating">
            <input type="text" id="city" name="city" placeholder=" " required value="<?= old('city', $old) ?>" />
            <label for="city">City *</label>
            <small class="error-msg" data-for="city"></small>
          </div>
          <div class="field floating">
            <input type="text" id="state" name="state" placeholder=" " required value="<?= old('state', $old) ?>" />
            <label for="state">State *</label>
            <small class="error-msg" data-for="state"></small>
          </div>
          <div class="field floating">
            <input type="text" id="pinCode" name="pinCode" maxlength="6" placeholder=" " required value="<?= old('pinCode', $old) ?>" />
            <label for="pinCode">PIN Code *</label>
            <small class="error-msg" data-for="pinCode"></small>
          </div>
        </div>
      </section>

      <section id="academic-section" class="glass-card form-section">
        <h2>03. Educational Details &amp; Security</h2>
        <div class="grid-2">
          <div class="field floating">
            <select id="qualification" name="qualification" required>
              <option value=""></option>
              <?php foreach ($qualifications as $q): ?>
                <option value="<?= htmlspecialchars($q, ENT_QUOTES, 'UTF-8') ?>" <?= (($old['qualification'] ?? '') === $q) ? 'selected' : '' ?>>
                  <?= htmlspecialchars($q, ENT_QUOTES, 'UTF-8') ?>
                </option>
              <?php endforeach; ?>
            </select>
            <label for="qualification">Educational Qualification *</label>
            <small class="error-msg" data-for="qualification"></small>
          </div>
          <div class="field floating">
            <select id="course" name="course" required>
              <option value=""></option>
              <?php foreach ($courses as $c): ?>
                <option value="<?= htmlspecialchars($c, ENT_QUOTES, 'UTF-8') ?>" <?= (($old['course'] ?? '') === $c) ? 'selected' : '' ?>>
                  <?= htmlspecialchars($c, ENT_QUOTES, 'UTF-8') ?>
                </option>
              <?php endforeach; ?>
            </select>
            <label for="course">Course Selection *</label>
            <small class="error-msg" data-for="course"></small>
          </div>
        </div>

        <div class="grid-2">
          <div class="field floating">
            <input type="password" id="password" name="password" placeholder=" " required autocomplete="new-password" />
            <label for="password">Password *</label>
            <small id="strengthLabel" class="helper-msg"></small>
            <small class="error-msg" data-for="password"></small>
          </div>
          <div class="field floating">
            <input type="password" id="confirmPassword" name="confirmPassword" placeholder=" " required autocomplete="new-password" />
            <label for="confirmPassword">Confirm Password *</label>
            <small class="error-msg" data-for="confirmPassword"></small>
          </div>
        </div>
      </section>

      <div class="action-bar glass-card">
        <div class="action-left">
          <button type="reset" id="resetBtn" class="btn btn-secondary">Reset Form</button>
          <button type="button" id="clearAllBtn" class="btn btn-ghost">Clear All</button>
        </div>
        <button type="submit" id="submitBtn" class="btn btn-primary">Preview &amp; Submit</button>
      </div>
    </form>
  </main>

  <div id="confirmModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modalTitle" hidden>
    <div class="modal-card glass-card">
      <h3 id="modalTitle">Confirm Your Registration</h3>
      <p class="modal-subtitle">Please verify your details before submitting your application.</p>
      <div id="summaryGrid" class="summary-grid"></div>
      <div class="modal-actions">
        <button type="button" id="cancelModalBtn" class="btn btn-secondary">Back to Edit</button>
        <button type="button" id="confirmSubmitBtn" class="btn btn-primary">Confirm &amp; Submit</button>
      </div>
    </div>
  </div>

  <footer class="site-footer">
    <p>&copy; <?= date('Y') ?> Smart Registration Portal. All rights reserved.</p>
  </footer>

  <script src="script.js"></script>
</body>
</html>
