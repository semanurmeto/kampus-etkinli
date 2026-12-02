import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

// Maliyet: sayı büyüdükçe hash yavaşlar, tahmin etmek zorlaşır
const HASH_MALIYETI = 10;

function hata(res, status, message) {
  return res.status(status).json({ error: { message } });
}

const doluMetin = (v) => typeof v === "string" && v.trim() !== "";

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    if (!doluMetin(name) || !doluMetin(email) || !doluMetin(password)) {
      return hata(res, 400, "name, email and password are required");
    }
    if (password.length < 6) {
      return hata(res, 400, "password must be at least 6 characters");
    }

    const normalEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalEmail })) {
      return hata(res, 409, "Email already registered");
    }

    const passwordHash = await bcrypt.hash(password, HASH_MALIYETI);
    const user = await User.create({ name, email: normalEmail, passwordHash });
    res.status(201).json(user); // toJSON passwordHash'i siler
  } catch (err) {
    // Aynı anda iki kayıt gelirse unique index yakalar
    if (err.code === 11000) return hata(res, 409, "Email already registered");
    if (err.name === "ValidationError") return hata(res, 400, err.message);
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    // Kullanıcı yok da parola yanlış da aynı yanıt: kimin kayıtlı olduğu sızmasın
    const gecersiz = () => hata(res, 401, "Invalid email or password");

    if (!doluMetin(email) || typeof password !== "string") return gecersiz();

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return gecersiz();

    // Hash her seferinde farklı (salt), === ile değil compare ile karşılaştırılır
    const dogru = await bcrypt.compare(password, user.passwordHash);
    if (!dogru) return gecersiz();

    const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me — middleware'den geçtiyse req.user.id dolu
export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    // Token geçerli ama kullanıcı silinmiş olabilir
    if (!user) return hata(res, 401, "User not found");
    res.json(user);
  } catch (err) {
    next(err);
  }
}
