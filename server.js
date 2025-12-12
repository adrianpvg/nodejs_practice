const express = require("express");
const connectDB = require("./db/connection.js");
const session = require("express-session");
const userRoutes = require("./routes/userRoutes");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: "mysupersecretkey",
    resave: false,
    saveUninitialized: true,
  })
);

app.set("view engine", "ejs");
connectDB();

app.use("/users", userRoutes);

app.listen(3000, () => {
  console.log(`Server running at: http://localhost:3000`);
});
