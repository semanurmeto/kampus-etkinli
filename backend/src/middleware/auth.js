import jwt from "jsonwebtoken";

function yetkisiz(res) {
  return res.status(401).json({ error: { message: "Unauthorized" } });
}

// Korumalı rotalardan önce çalışır: "Bu isteği gönderen kim?"
export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  // Başlık yoksa ya da "Bearer " ile başlamıyorsa
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return yetkisiz(res);
  }

  const token = header.slice("Bearer ".length).trim();
  try {
    // verify imzayı ve süreyi kontrol eder (decode etmezdi): bozuk, sahte ya da süresi dolmuş → hata
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.sub) return yetkisiz(res);
    req.user = { id: payload.sub };
    next();
  } catch {
    return yetkisiz(res);
  }
}
