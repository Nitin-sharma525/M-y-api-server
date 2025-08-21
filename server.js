const express = require("express");
const path = require("path");
const cors = require("cors");
const { connectDb } = require("./helper/index.js");
const router = require("./router/index.js");
const app = express();
const port = 4000;
app.set('view engine', 'ejs');  
connectDb();
app.use(express.json());
app.use(cors());
app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.use("/api/form", router);
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
