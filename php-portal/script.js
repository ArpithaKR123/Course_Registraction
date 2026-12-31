$(function () {
  const $form = $('#registrationForm');
  const $modal = $('#confirmModal');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const pinRegex = /^\d{5,6}$/;
  let confirmed = false;

  function setError(field, message) {
    $form.find('.error-msg[data-for="' + field + '"]').text(message || '');
  }

  function clearErrors() {
    $form.find('.error-msg').text('');
  }

  function updateProgress() {
    const checks = [
      $('#fullName').val().trim().length >= 2,
      Boolean($('#dob').val()),
      $('input[name="gender"]:checked').length > 0,
      emailRegex.test($('#email').val().trim()),
      $('#mobile').val().replace(/\D/g, '').length >= 10,
      $('#address').val().trim().length >= 5,
      $('#city').val().trim().length >= 2,
      $('#state').val().trim().length >= 2,
      pinRegex.test($('#pinCode').val().trim()),
      Boolean($('#qualification').val()),
      Boolean($('#course').val()),
      $('#password').val().length >= 8,
      $('#confirmPassword').val().length > 0 && $('#confirmPassword').val() === $('#password').val(),
      $('#photo')[0].files.length > 0,
    ];
    const done = checks.filter(Boolean).length;
    const pct = Math.round((done / checks.length) * 100);
    $('#progressPercent').text(pct + '%');
    $('#progressBar').css('width', pct + '%');
  }

  function updateStrength() {
    const pw = $('#password').val();
    if (!pw) {
      $('#strengthLabel').text('');
      return;
    }
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[a-z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    const labels = ['Weak', 'Weak', 'Fair', 'Fair', 'Good', 'Strong'];
    $('#strengthLabel').text('Strength: ' + labels[score]);
  }

  function validateForm() {
    clearErrors();
    let valid = true;

    const fullName = $('#fullName').val().trim();
    if (fullName.length < 2) {
      setError('fullName', 'Please enter your full name.');
      valid = false;
    }

    if (!$('#dob').val()) {
      setError('dob', 'Please select your date of birth.');
      valid = false;
    }

    if ($('input[name="gender"]:checked').length === 0) {
      setError('gender', 'Please choose your gender.');
      valid = false;
    }

    const email = $('#email').val().trim();
    if (!emailRegex.test(email)) {
      setError('email', 'Please enter a valid email address.');
      valid = false;
    }

    const digits = $('#mobile').val().replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      setError('mobile', 'Please enter a valid 10 to 15 digit mobile number.');
      valid = false;
    }

    if ($('#address').val().trim().length < 5) {
      setError('address', 'Please enter your full street address.');
      valid = false;
    }

    if ($('#city').val().trim().length < 2) {
      setError('city', 'Please enter your city.');
      valid = false;
    }

    if ($('#state').val().trim().length < 2) {
      setError('state', 'Please enter your state.');
      valid = false;
    }

    if (!pinRegex.test($('#pinCode').val().trim())) {
      setError('pinCode', 'PIN code must be 5 or 6 digits.');
      valid = false;
    }

    if (!$('#qualification').val()) {
      setError('qualification', 'Please select your educational qualification.');
      valid = false;
    }

    if (!$('#course').val()) {
      setError('course', 'Please select a course.');
      valid = false;
    }

    const pw = $('#password').val();
    if (pw.length < 8 || !/[A-Z]/.test(pw) || !/[a-z]/.test(pw) || !/\d/.test(pw)) {
      setError('password', 'Use at least 8 characters with uppercase, lowercase, and a number.');
      valid = false;
    }

    if ($('#confirmPassword').val() !== pw || !$('#confirmPassword').val()) {
      setError('confirmPassword', 'Passwords do not match.');
      valid = false;
    }

    return valid;
  }

  $form.on('input change', 'input, select, textarea', function () {
    updateProgress();
    if (this.id === 'password') updateStrength();
  });

  $('#photo').on('change', function () {
    const file = this.files[0];
    setError('photo', '');
    if (!file) {
      $('#photoPreview').html('Photo');
      $('#removePhotoBtn').hide();
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('photo', 'Only PNG, JPG, or WEBP files are allowed.');
      this.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('photo', 'Profile photo must be 2 MB or smaller.');
      this.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = function (e) {
      const img = $('<img>').attr('src', e.target.result).attr('alt', 'Preview');
      $('#photoPreview').empty().append(img);
      $('#removePhotoBtn').show();
    };
    reader.readAsDataURL(file);
  });

  $('#removePhotoBtn').on('click', function () {
    $('#photo').val('');
    $('#photoPreview').text('Photo');
    $(this).hide();
    updateProgress();
  });

  $('#clearAllBtn').on('click', function () {
    $form[0].reset();
    $form.find('input[type="text"], input[type="email"], input[type="tel"], input[type="date"], input[type="password"], textarea').val('');
    $form.find('select').val('');
    $form.find('input[type="radio"]').prop('checked', false);
    $('#photoPreview').text('Photo');
    $('#removePhotoBtn').hide();
    $('#strengthLabel').text('');
    clearErrors();
    updateProgress();
  });

  $('#resetBtn').on('click', function () {
    setTimeout(function () {
      $('#photoPreview').text('Photo');
      $('#removePhotoBtn').hide();
      $('#strengthLabel').text('');
      clearErrors();
      updateProgress();
    }, 0);
  });

  $form.on('submit', function (e) {
    if (confirmed) return true;
    e.preventDefault();
    if (!validateForm()) return false;

    const rows = [
      ['Full Name', $('#fullName').val().trim()],
      ['Date of Birth', $('#dob').val()],
      ['Gender', $('input[name="gender"]:checked').val()],
      ['Email', $('#email').val().trim()],
      ['Mobile', $('#mobile').val().trim()],
      ['Location', $('#city').val().trim() + ', ' + $('#state').val().trim() + ' ' + $('#pinCode').val().trim()],
      ['Qualification', $('#qualification').val()],
      ['Course', $('#course').val()],
    ];

    const $dl = $('<dl>').css({ display: 'contents' });
    rows.forEach(function (pair) {
      const $wrap = $('<div>');
      $wrap.append($('<dt>').text(pair[0]));
      $wrap.append($('<dd>').text(pair[1]));
      $dl.append($wrap);
    });
    $('#summaryGrid').empty().append($dl);
    $modal.removeAttr('hidden');
    return false;
  });

  $('#cancelModalBtn').on('click', function () {
    $modal.attr('hidden', true);
  });

  $('#confirmSubmitBtn').on('click', function () {
    confirmed = true;
    $(this).prop('disabled', true).text('Submitting...');
    $form.trigger('submit');
  });

  updateProgress();
});
