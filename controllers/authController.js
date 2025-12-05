const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { createUser, getUserByEmail } = require("../models/userModel");

require("dotenv").config();

// REGISTER
async function register(req, res) {
    try {
        const { name, email, password } = req.body;
        const existingUser = await getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ message: "Email sudah digunakan" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const userId = await createUser({
            name,
            email,
            password: hashedPassword,
            createdAt: new Date(),
        });
        res.status(201).json({ message: "Registrasi berhasil", userId });
    } catch (error) {
        console.error("Error register:", error);
        res.status(500).json({ message: "Terjadi kesalahan server" });
    }
}

// LOGIN
async function login(req, res) {
    try {
        const { email, password } = req.body;
        const user = await getUserByEmail(email);
        if (!user) return res.status(400).json({ message: "Email tidak ditemukan" });
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return res.status(400).json({ message: "Password salah" });
        const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, {
            expiresIn: "1d",
        });
        res.status(200).json({ message: "Login berhasil", token });
    } catch (error) {
        console.error("Error login:", error);
        res.status(500).json({ message: "Terjadi kesalahan server" });
    }
}

// LOGOUT
async function logout(req, res) {
    res.clearCookie("token");
    res.json({ message: "Logout berhasil!" });
}

module.exports = { register, login, logout };