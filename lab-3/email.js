const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const msg = document.getElementById("msg");

document.getElementById("email").addEventListener("input", e => {
  if (re.test(e.target.value)) {
    msg.textContent = "✓";
    msg.style.color = "green";
  } else {
    msg.textContent = "Invalid email";
    msg.style.color = "red";
  }
});
