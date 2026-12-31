<?php
declare(strict_types=1);
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.php');
    exit;
}

// Verify CSRF token
$submittedToken = (string)($_POST['csrf_token'] ?? '');
$sessionToken = (string)($_SESSION['csrf_token'] ?? '');
if ($submittedToken === '' || $sessionToken === '' || !hash_equals($sessionToken, $submittedToken)) {
    $_SESSION['form_errors'] = ['csrf' => 'Invalid session token. Please refresh and submit again.'];
    header('Location: index.php');
    exit;
}

function clean(string $key, int $max = 300): string {
    return substr(trim((string)($_POST[$key] ?? '')), 0, $max);
}

$fullName = clean('fullName', 100);
$dob = clean('dob', 20);
$gender = clean('gender', 20);
$email = clean('email', 160);
$mobile = clean('mobile', 30);
$address = clean('address', 260);
$city = clean('city', 80);
$state = clean('state', 80);
$pinCode = clean('pinCode', 10);
$qualification = clean('qualification', 120);
$course = clean('course', 140);
$password = (string)($_POST['password'] ?? '');
$confirmPassword = (string)($_POST['confirmPassword'] ?? '');

$errors = [];

if ($fullName === '' || !preg_match("/^[A-Za-z][A-Za-z\s.'-]{1,99}$/", $fullName)) {
    $errors['fullName'] = 'Please enter a valid full name.';
}

$dobDate = DateTime::createFromFormat('Y-m-d', $dob);
if (!$dobDate || $dobDate->format('Y-m-d') !== $dob || $dobDate > new DateTime()) {
    $errors['dob'] = 'Please enter a valid date of birth.';
} else {
    $age = (new DateTime())->diff($dobDate)->y;
    if ($age < 13) {
        $errors['dob'] = 'Applicants must be at least 13 years old.';
    }
}

if (!in_array($gender, ['Male', 'Female', 'Other'], true)) {
    $errors['gender'] = 'Please choose your gender.';
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please enter a valid email address.';
}

$mobileDigits = preg_replace('/\D+/', '', $mobile) ?? '';
if (strlen($mobileDigits) < 10 || strlen($mobileDigits) > 15) {
    $errors['mobile'] = 'Please enter a valid 10 to 15 digit mobile number.';
}

if (strlen($address) < 5) {
    $errors['address'] = 'Please provide your full street address.';
}

if (strlen($city) < 2) {
    $errors['city'] = 'Please enter your city.';
}

if (strlen($state) < 2) {
    $errors['state'] = 'Please enter your state.';
}

if (!preg_match('/^\d{5,6}$/', $pinCode)) {
    $errors['pinCode'] = 'PIN code must be 5 or 6 digits.';
}

if ($qualification === '') {
    $errors['qualification'] = 'Please select your educational qualification.';
}

if ($course === '') {
    $errors['course'] = 'Please select a course.';
}

if (strlen($password) < 8 || !preg_match('/[A-Z]/', $password) || !preg_match('/[a-z]/', $password) || !preg_match('/\d/', $password)) {
    $errors['password'] = 'Password must be at least 8 characters and include uppercase, lowercase, and a number.';
}

if ($password !== $confirmPassword) {
    $errors['confirmPassword'] = 'Passwords do not match.';
}

// Validate optional profile photo upload using MIME inspection
$photoDataUrl = '';
if (!empty($_FILES['photo']['name'])) {
    $file = $_FILES['photo'];
    if ($file['error'] !== UPLOAD_ERR_OK) {
        $errors['photo'] = 'Photo upload failed. Please try another file.';
    } elseif ($file['size'] > 2 * 1024 * 1024) {
        $errors['photo'] = 'Profile photo must be 2 MB or smaller.';
    } else {
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file['tmp_name']);
        $allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!in_array($mime, $allowedMimes, true)) {
            $errors['photo'] = 'Only PNG, JPG, or WEBP images are allowed.';
        } else {
            $bytes = file_get_contents($file['tmp_name']);
            if ($bytes !== false) {
                $photoDataUrl = 'data:' . $mime . ';base64,' . base64_encode($bytes);
            }
        }
    }
}

if (!empty($errors)) {
    $_SESSION['form_errors'] = $errors;
    $_SESSION['form_old'] = [
        'fullName' => $fullName,
        'dob' => $dob,
        'gender' => $gender,
        'email' => $email,
        'mobile' => $mobile,
        'address' => $address,
        'city' => $city,
        'state' => $state,
        'pinCode' => $pinCode,
        'qualification' => $qualification,
        'course' => $course,
    ];
    header('Location: index.php');
    exit;
}

// Hash password securely before any storage (never expose plaintext password)
$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$registrationId = 'SRP-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(3)));

$record = [
    'registrationId' => $registrationId,
    'fullName' => $fullName,
    'dob' => $dob,
    'gender' => $gender,
    'email' => strtolower($email),
    'mobile' => $mobile,
    'address' => $address,
    'city' => $city,
    'state' => $state,
    'pinCode' => $pinCode,
    'qualification' => $qualification,
    'course' => $course,
    'photoDataUrl' => $photoDataUrl,
    'submittedAt' => date('F j, Y, g:i A'),
];

// Optionally append to a private JSON file outside web root or protected folder
// $store = ['record' => $record, 'passwordHash' => $passwordHash];

$_SESSION['registration_success'] = $record;
unset($_SESSION['csrf_token']); // Rotate CSRF token after successful submit

header('Location: success.php');
exit;
