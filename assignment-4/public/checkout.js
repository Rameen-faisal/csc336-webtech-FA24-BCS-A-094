
const checkoutForm = document.getElementById('checkout-form');

if (checkoutForm) {
  const rules = {
    name: {
      regex: /^[A-Za-z][A-Za-z\s.'-]{1,49}$/,
      message: 'Enter your full name using letters only (2-50 characters).'
    },

    email: {
      regex: /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/,
      message: 'Enter a valid email address, e.g. name@example.com.'
    },

    phone: {
      regex: /^(?:\+92[\s-]?|0)3\d{2}[\s-]?\d{7}$/,
      message: 'Enter a valid mobile number, e.g. 0300-1234567 or +92 300 1234567.'
    },

    address: {
      regex: /^(?=.*[A-Za-z])[A-Za-z0-9\s.,#/-]{10,120}$/,
      message: 'Enter a full address (10-120 characters: letters, numbers, spaces and . , # / -).'
    }
  };

  function validateField(input) {
    const rule = rules[input.id];
    const valid = rule.regex.test(input.value.trim());

    input.classList.toggle('is-invalid', !valid);
    input.classList.toggle('is-valid', valid);
    input.nextElementSibling.textContent = valid ? '' : rule.message;

    return valid;
  }

  const fields = Object.keys(rules).map((id) =>
    document.getElementById(id)
  );

  const loginNote = document.getElementById('login-note');
  const errorBox = document.getElementById('order-error');
  const submitBtn = checkoutForm.querySelector('button[type="submit"]');

  const currentUser = getUser();
  if (getToken() && currentUser) {
    document.getElementById('name').value = currentUser.name || '';
    document.getElementById('email').value = currentUser.email || '';
  } else if (loginNote) {
    loginNote.hidden = false;
  }

  fields.forEach((input) => {
    input.addEventListener('blur', () => validateField(input));

    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        validateField(input);
      }
    });
  });

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  checkoutForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.hidden = true;

    const results = fields.map(validateField);

    if (results.includes(false)) {
      fields[results.indexOf(false)].focus();
      return;
    }

    if (!getToken()) {
      window.location.href = 'login.html?next=cart.html';
      return;
    }

    const customer = {
      name: document.getElementById('name').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      address: document.getElementById('address').value.trim()
    };

    const items = cart.map((item) => ({ productId: item.id, quantity: item.quantity }));

    submitBtn.disabled = true;
    submitBtn.textContent = 'Placing order...';

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + getToken()
        },
        body: JSON.stringify({ items, customer })
      });
      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        clearAuth();
        window.location.href = 'login.html?next=cart.html';
        return;
      }

      if (!response.ok) {
        showError(data.error || 'Could not place your order. Please try again.');
        return;
      }

      clearCart();
      checkoutForm.reset();

      fields.forEach((field) => {
        field.classList.remove('is-valid', 'is-invalid');
      });

      renderCart();

      document.getElementById('cart-empty').hidden = true;

      const success = document.getElementById('order-success');
      success.textContent =
        'Thank you, ' + customer.name +
        '! Order #' + String(data.id).slice(-6).toUpperCase() + ' (' + formatPrice(data.total) + ') has been placed.';
      success.hidden = false;
    } catch (err) {
      console.error(err);
      showError('Could not reach the server. Make sure it is running (npm start).');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Place Order';
    }
  });
}
