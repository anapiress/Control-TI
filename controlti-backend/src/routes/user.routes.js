const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const verifyRole = require("../middlewares/role.middleware");
const { listUsers, deleteUser } = require("../controllers/user.controller");

const router = express.Router();

router.get("/", authMiddleware, verifyRole("admin"), listUsers);
router.delete("/:id", authMiddleware, verifyRole("admin"), deleteUser);

module.exports = router;
