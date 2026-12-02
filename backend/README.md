# Kampüs Etkinlikleri API

Kampüs etkinliklerini JSON olarak veren Express REST API. Veriler MongoDB'de (Mongoose) tutulur; sunucu kapanıp açıldığında kayıtlar durur.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # MONGODB_URI'yi kendi veritabanı adresinle değiştir
npm run seed           # veritabanını 6 örnek etkinlikle doldurur
npm run dev
```

Sunucu `http://localhost:3000` adresinde açılır. Sağlık kontrolü: `GET /health`.

`npm run seed` önce `events` koleksiyonunu temizler, sonra 6 etkinlik ekler; kaç kez çalıştırılırsa çalıştırılsın 6 kayıt kalır.

## Ortam Değişkenleri

| Değişken | Açıklama | Örnek |
|---|---|---|
| PORT | Sunucunun dinleyeceği port | 3000 |
| MONGODB_URI | MongoDB bağlantı adresi (sonunda veritabanı adı `/kampus`) | mongodb://127.0.0.1:27017/kampus |

Gerçek değerler `.env` dosyasında durur ve GitHub'a gönderilmez. `.env.example` sadece yer tutucu içerir.

## Klasör Yapısı

```
src/
  app.js                         Express uygulaması, middleware, route'lar, hata yakalayıcı
  server.js                      .env'i okur, veritabanına bağlanır, portu dinler
  seed.js                        Veritabanını örnek veriyle doldurur
  config/database.js             MongoDB bağlantısı
  models/event-model.js          Event schema ve modeli
  data/seed-events.js            Seed verisi
  routes/event-routes.js         Adres → controller eşleşmesi
  controllers/event-controller.js İstek → veritabanı → yanıt
```

## REST Sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
|---|---|---|---|---|---|
| GET | /events | Listeyi getir (`?category=` ile filtrelenebilir) | 200 | - | Sprint 7-8 |
| GET | /events/:id | Tek etkinlik | 200 | 404 | Sprint 7-8 |
| POST | /events | Yeni etkinlik | 201 | 400 | Sprint 7-8 |
| PATCH | /events/:id | Güncelle | 200 | 400, 404 | Sprint 9 |
| DELETE | /events/:id | Sil | 204 | 404 | Sprint 9 |

- `:id` MongoDB'nin verdiği `_id` değeridir (ör. `6af57a006f13ad018f7b7a55`). Biçimi geçersiz id'ler de 404 döner.
- Doğrulama kuralları schema'dadır: `title` (3-100 karakter), `category` (Seminer, Atölye, Söyleşi, Yarışma) ve `date` zorunludur. Kurala uymayan POST 400 döner.
- Her kayıtta `createdAt` ve `updatedAt` alanları otomatik tutulur.
- Beklenmeyen hatalarda yanıt 500 olur, sunucu çalışmaya devam eder.

### Hata biçimi

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

## İstekler

Postman koleksiyonu: `requests/kampus-api.json` (6 istek). "2 Etkinlik listesi" isteği listedeki ilk `_id`'yi `eventId` değişkenine kaydeder; "3 Tek etkinlik" bu değişkeni kullanır.
