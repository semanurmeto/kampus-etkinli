// Kampus Etkinlik API - Ana Sunucu Dosyasi
import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = process.env.PORT || 3000;

try {
  // Token imzalamak için secret şart; yedek değer yok, eksikse sunucu hiç açılmaz
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET tanımlı değil");
  }
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`API: http://localhost:${PORT}`);
  });
} catch (err) {
  console.error(`Bağlanılamadı: ${err.message}`);
  process.exit(1);
}
