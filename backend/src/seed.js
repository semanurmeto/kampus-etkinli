import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

await connectDatabase();

// Önce etkinlikleri ve kullanıcıları temizle: aynı e-posta ikinci çalıştırmada unique hatası vermesin
await Event.deleteMany({});
await User.deleteMany({});

// Seed kullanıcısının parolasını kimsenin bilmesi gerekmiyor; rastgele, veritabanında sadece hash'i durur
const parola = crypto.randomBytes(24).toString("hex");
const owner = await User.create({
  name: "Kampüs Etkinlik Ekibi",
  email: "seed@kampus.local",
  passwordHash: await bcrypt.hash(parola, 10),
});

const created = await Event.insertMany(seedEvents.map((e) => ({ ...e, owner: owner._id })));
console.log(`1 kullanıcı ve ${created.length} etkinlik eklendi`);
await mongoose.disconnect();
