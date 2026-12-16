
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

  fields.forEach((input) => {
    input.addEventListener('blur', () => validateField(input));

    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        validateField(input);
      }
    });
  });

  checkoutForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const results = fields.map(validateField);

    if (results.includes(false)) {
      fields[results.indexOf(false)].focus();
      return;
    }

    const customerName = document.getElementById('name').value.trim();
    const total = formatPrice(getCartTotal());

    clearCart();
    checkoutForm.reset();

    fields.forEach((field) => {
      field.classList.remove('is-valid', 'is-invalid');
    });

    renderCart();

    document.getElementById('cart-empty').hidden = true;

    const success = document.getElementById('order-success');
    success.textContent =
      'Thank you, ' + customerName +
      '! Your order (' + total + ') has been placed.';
    success.hidden = false;
  });
}
