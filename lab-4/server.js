const express = require("express");
const app = express();

app.use(express.static(__dirname));

app.get("/api/products", (req, res) => {
  res.status(200).json([
    { id: 1, name: "Laptop", price: 900 },
    { id: 2, name: "Mouse", price: 20 },
    { id: 3, name: "Keyboard", price: 45 },
    { id: 4, name: "Monitor", price: 200 },
    { id: 5, name: "Headphones", price: 60 },
    { id: 6, name: "Webcam", price: 50 },
    { id: 7, name: "Printer", price: 150 },
    { id: 8, name: "Router", price: 70 },
    { id: 9, name: "Speaker", price: 80 },
    { id: 10, name: "Tablet", price: 300 }
  ]);
});

app.listen(3000);
