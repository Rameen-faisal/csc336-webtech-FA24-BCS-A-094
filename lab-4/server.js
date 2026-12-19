const express = require("express");
const path = require("path");
const app = express();


app.use(express.static(path.join(__dirname, "public")));

app.get("/api/products", (req, res) => {
  res.status(200).json([
    { id: 1, name: "Laptop", price: 150000 },
    { id: 2, name: "Mouse", price: 2500 },
    { id: 3, name: "Keyboard", price: 5000 },
    { id: 4, name: "Monitor", price: 45000 },
    { id: 5, name: "Headphones", price: 8500 },
    { id: 6, name: "Webcam", price: 6500 },
    { id: 7, name: "Printer", price: 35000 },
    { id: 8, name: "Router", price: 7500 },
    { id: 9, name: "Speaker", price: 9000 },
    { id: 10, name: "Tablet", price: 65000 }
  ]);
});

app.listen(3000);
