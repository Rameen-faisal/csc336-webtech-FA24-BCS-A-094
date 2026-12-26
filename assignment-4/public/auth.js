const authForm = document.getElementById('auth-form');

if (authForm) {
  const isRegister = authForm.dataset.mode === 'register';
  const errorBox = document.getElementById('auth-error');
  const submitBtn = authForm.querySelector('button[type="submit"]');
  const next = new URLSearchParams(window.location.search).get('next');
  const redirectTo = next === 'cart.html' ? 'cart.html' : 'index.html';

  const rules = {
    email: {
      regex: /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/,
      message: 'Enter a valid email address, e.g. name@example.com.'
    },
    password: {
      regex: isRegister ? /^.{6,72}$/ : /^.+$/,
      message: isRegister ? 'Password must be 6-72 characters.' : 'Enter your password.'
    }
  };
  if (isRegister) {
    rules.name = {
      regex: /^[A-Za-z][A-Za-z\s.'-]{1,49}$/,
      message: 'Enter your full name using letters only (2-50 characters).'
    };
  }

  const fields = Object.keys(rules).map((id) => document.getElementById(id));

  function validateField(input) {
    const rule = rules[input.id];
    const valid = rule.regex.test(input.id === 'password' ? input.value : input.value.trim());
    input.classList.toggle('is-invalid', !valid);
    input.classList.toggle('is-valid', valid);
    input.nextElementSibling.textContent = valid ? '' : rule.message;
    return valid;
  }

  fields.forEach((input) => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) validateField(input);
    });
  });

  authForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.hidden = true;

    const results = fields.map(validateField);
    if (results.includes(false)) {
      fields[results.indexOf(false)].focus();
      return;
    }

    const body = {
      email: document.getElementById('email').value.trim(),
      password: document.getElementById('password').value
    };
    if (isRegister) body.name = document.getElementById('name').value.trim();

    submitBtn.disabled = true;
    try {
      const response = await fetch(isRegister ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        errorBox.textContent = data.error || 'Something went wrong. Please try again.';
        errorBox.hidden = false;
        return;
      }

      setAuth(data.token, data.user);
      window.location.href = redirectTo;
    } catch (err) {
      console.error(err);
      errorBox.textContent = 'Could not reach the server. Make sure it is running (npm start).';
      errorBox.hidden = false;
    } finally {
      submitBtn.disabled = false;
    }
  });
}
