import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

// PATCH ile değiştirilemeyen alanlar
const KORUNAN_ALANLAR = ["_id", "owner", "createdAt", "updatedAt", "__v"];

// Bütün 404'ler aynı yerden
function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

// Giriş yapmış ama bu etkinliğin sahibi değil
function forbidden(res) {
  return res.status(403).json({ error: { message: "You are not the owner of this event" } });
}

// owner bir ObjectId, req.user.id bir metin: === ile doğrudan karşılaştırılmaz, önce metne çevrilir
function sahibiMi(event, req) {
  return event.owner?.toString() === req.user.id;
}

// GET /events (?search=atölye&category=Atölye isteğe bağlı)
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    // Sadece metin kabul edilir: ?category[$ne]=x gibi sorgular filtreye MongoDB işleci sokamaz
    if (typeof category === "string" && category) filter.category = category;
    if (typeof search === "string" && search) {
      // ( * ? gibi işaretler aramayı bozmasın
      const guvenli = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" }; // büyük/küçük harf fark etmez
    }
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/upcoming — bugün ve sonrası, en yakın önce
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({ date: { $gte: todayStart() } }).sort({ date: 1, time: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/:id
export async function getEventById(req, res, next) {
  try {
    // Biçimi yanlış id (ör. "yok") CastError fırlatmasın, 404 dönsün
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    next(err);
  }
}

// POST /events (token gerekir)
export async function createEvent(req, res, next) {
  try {
    // _id, createdAt gibi alanları istemci belirleyemez; body'den atılır
    const veri = { ...(req.body ?? {}) };
    KORUNAN_ALANLAR.forEach((k) => delete veri[k]);
    // Önce body, sonra owner: body'ye yazılan sahte owner token'daki kullanıcıyla ezilir
    const event = await Event.create({ ...veri, owner: req.user.id });
    res.status(201).json(event);
  } catch (err) {
    // Doğrulamayı schema yapar, burada 400'e çevrilir
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// PATCH /events/:id — sadece sahibi, sadece gönderilen alanlar değişir
export async function updateEvent(req, res, next) {
  try {
    // Önce bul (yoksa 404), sonra sahibine bak (değilse 403), en son değiştir
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const mevcut = await Event.findById(req.params.id);
    if (!mevcut) return notFound(res);
    if (!sahibiMi(mevcut, req)) return forbidden(res);

    const body = req.body ?? {};
    if (typeof body !== "object" || Array.isArray(body) || Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }

    // {"$set": {"owner": ...}} gibi MongoDB işleçleri ya da "a.b" yolları ile korunan alanlar atlatılamasın
    const islecli = Object.keys(body).filter((k) => k.startsWith("$") || k.includes("."));
    if (islecli.length > 0) {
      return res.status(400).json({ error: { message: `${islecli.join(", ")} is not allowed` } });
    }

    const korunan = Object.keys(body).filter((k) => KORUNAN_ALANLAR.includes(k));
    if (korunan.length > 0) {
      return res.status(400).json({ error: { message: `${korunan.join(", ")} cannot be changed` } });
    }

    const event = await Event.findByIdAndUpdate(req.params.id, body, {
      returnDocument: "after", // güncellenmiş kaydı döndür
      runValidators: true, // schema kuralları burada da çalışsın
    });
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    // Kurala uymayan değer (ValidationError) ya da yanlış tür/tarih (CastError) → 400
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// DELETE /events/:id — sadece sahibi; silindi: 204, gövde yok
export async function deleteEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res); // ikinci silme de buraya düşer
    if (!sahibiMi(event, req)) return forbidden(res);
    await event.deleteOne();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
