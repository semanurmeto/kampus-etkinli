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
  data/seed-events.js            Seed verisi (2'si geçmiş tarihli)
  utils/date.js                  GG-AA-YYYY ↔ Date dönüşümü, bugünün başı
  routes/event-routes.js         Adres → controller eşleşmesi
  controllers/event-controller.js İstek → veritabanı → yanıt
```

## REST Sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
|---|---|---|---|---|---|
| GET | /health | Sunucu ayakta mı | 200 | - | Çalışıyor |
| GET | /events | Listeyi getir, tarihe göre sıralı | 200 | - | Çalışıyor |
| GET | /events?search=&category= | Başlıkta ara ve/veya kategoriye göre filtrele | 200 | - | Çalışıyor |
| GET | /events/upcoming | Bugün ve sonrası, en yakın önce | 200 | - | Çalışıyor |
| GET | /events/:id | Tek etkinlik | 200 | 404 | Çalışıyor |
| POST | /events | Yeni etkinlik | 201 | 400 | Çalışıyor |
| PATCH | /events/:id | Sadece gönderilen alanları güncelle | 200 · güncel kayıt | 400, 404 | Çalışıyor |
| DELETE | /events/:id | Sil | 204 · gövde yok | 404 | Çalışıyor |

- `:id` MongoDB'nin verdiği `_id` değeridir (ör. `6af57a006f13ad018f7b7a55`). Geçersiz ya da olmayan id her yerde 404 döner.
- **Tarih her yerde `GG-AA-YYYY`** biçimindedir (ör. `"15-10-2026"`). Veritabanında gerçek `Date` olarak tutulur, böylece sıralama ve `/upcoming` doğru çalışır. `"2026-12-20"` ya da `"31-02-2026"` gibi değerler 400 döner.
- Doğrulama kuralları schema'dadır: `title` (3-100 karakter), `category` (Seminer, Atölye, Söyleşi, Yarışma) ve `date` zorunludur. Kurala uymayan POST ve PATCH 400 döner.
- PATCH: boş body 400 (`Body is empty`); `_id`, `createdAt`, `updatedAt`, `__v` değiştirilemez (400).
- `search` büyük/küçük harf duyarsızdır; `( * ?` gibi özel karakterler güvenle aranır.
- `/events/upcoming` route'u `/:id`'den önce tanımlıdır; aksi halde "upcoming" bir id sanılırdı.
- Her kayıtta `createdAt` ve `updatedAt` alanları otomatik tutulur.
- Beklenmeyen hatalarda yanıt 500 olur, sunucu çalışmaya devam eder.

### Hata biçimi

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

## İstekler

- `requests/kampus-api.json`: Postman koleksiyonu (18 istek). "02 Etkinlik listesi" ilk `_id`'yi `eventId`'ye, "05 Etkinlik olustur" yeni kaydın `_id`'sini `newId`'ye kaydeder. PATCH ve DELETE istekleri bu yeni kayıtla çalışır, seed verisi bozulmaz.
- `requests/run-results.json`: Sprint 9 test collection'ının (18 istek, 45 test) çalıştırma sonucu, 0 hata.

Terminalden test etmek için (backend açıkken):

```bash
npm i -g newman
newman run requests/kampus-api.json
```
