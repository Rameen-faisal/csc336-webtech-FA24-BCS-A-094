let qty = 1;
const out = document.getElementById("qty");
document.getElementById("plus").onclick = () => { qty++; out.textContent = qty; };
document.getElementById("minus").onclick = () => { if (qty > 1) qty--; out.textContent = qty; };
