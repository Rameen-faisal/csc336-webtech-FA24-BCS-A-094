const products = ["Laptop", "Mouse", "Keyboard", "Monitor", "Headphones",
                  "Webcam", "Printer", "Router", "Speaker", "Tablet"];
const list = document.getElementById("list");

function render(items) {
  list.innerHTML = "";
  items.forEach(p => {
    const li = document.createElement("li");
    li.textContent = p;
    list.appendChild(li);
  });
}

document.getElementById("search").addEventListener("input", e => {
  const q = e.target.value.toLowerCase();
  render(products.filter(p => p.toLowerCase().includes(q)));
});

render(products);
