const express = require("express");
const router = express.Router();
const User = require("../models/user");
//const UserAccount = require("../models/useraccounts");
const bcrypt = require("bcrypt");

function redirectIfLoggedIn(req, res, next) {
  if (req.session.userId) {
    return res.send("You are already logged in. Please logout first.");
  }
  next();
}

const requireLogin = (req, res, next) => {
  if (!req.session.userId) {
    return res.redirect("/users/login");
  }
  next();
};

router.get("/", requireLogin, (req, res) => {
  res.render("index");
});

// user registration
router.get("/register", redirectIfLoggedIn, (req, res) => {
  res.render("registration", { formData: {}, errors: {} });
});

router.post("/register", async (req, res) => {
  try {
    const { name, password } = req.body;

    const existingUser = await User.findOne({ name });
    if (existingUser) {
      return res.render("registration", {
        errors: { name: { message: "Name is already taken" } },
        formData: { name, password },
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      password: hashedPassword,
    });
    res.redirect("/users/login");
  } catch (err) {
    console.error(err);
    //res.status(500).json({ error: "Registration failed" });
    return res.render("registration", {
      formData: req.body,
      errors: err.errors,
    });
  }
});

// LOGIN
router.get("/login", redirectIfLoggedIn, (req, res) => {
  res.render("login");
});

router.post("/login", async (req, res) => {
  try {
    const { name, password } = req.body;
    const user = await User.findOne({ name });

    if (user && (await bcrypt.compare(password, user.password))) {
      // res.json({ message: "Login successful" });
      req.session.userId = user._id;
      res.redirect("/users");
    } else {
      res.status(401).json({ message: "Invalid username or password" });
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Login failed" });
  }
});

router.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.send("Error logging out");
    res.redirect("/users/login");
  });
});

// READ ALL
// router.get("/", requireLogin, async (req, res) => {
//   const users = await UserAccount.find();
//   res.json(users);
// });

// READ ONE
// router.get('/:id', async (req, res) => {
//   const user = await User.findById(req.params.id);
//   res.json(user);
// });

// user registration
module.exports = router;
