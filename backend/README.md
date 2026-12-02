# Kampüs Etkinlikleri API

Kampüs etkinliklerini JSON olarak veren Express REST API. Veriler MongoDB'de (Mongoose) tutulur. Kullanıcılar kaydolur, giriş yapıp JWT token alır; etkinliği yalnızca sahibi değiştirebilir ya da silebilir. Okuma (GET) herkese açıktır.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # MONGODB_URI ve JWT_SECRET'i kendi değerlerinle değiştir
npm run seed           # 1 seed kullanıcısı ve 6 örnek etkinlik ekler
npm run dev
```

Sunucu `http://localhost:3000` adresinde açılır. Sağlık kontrolü: `GET /health`.

`npm run seed` önce `events` ve `users` koleksiyonlarını temizler, sonra bir seed kullanıcısı ve onun sahibi olduğu 6 etkinliği ekler; kaç kez çalıştırılırsa çalıştırılsın sonuç aynıdır. Seed kullanıcısının parolası her çalıştırmada rastgele üretilir, veritabanında sadece hash'i durur.

## Ortam Değişkenleri

| Değişken | Açıklama | Örnek |
|---|---|---|
| PORT | Sunucunun dinleyeceği port | 3000 |
| MONGODB_URI | MongoDB bağlantı adresi (sonunda veritabanı adı `/kampus`) | mongodb://127.0.0.1:27017/kampus |
| JWT_SECRET | Token'ları imzalayan gizli anahtar; uzun ve rastgele olmalı | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` ile üretilebilir |
| JWT_EXPIRES_IN | Token'ın geçerlilik süresi | 1h |

Gerçek değerler `.env` dosyasında durur ve GitHub'a gönderilmez. `.env.example` sadece yer tutucu içerir. `JWT_SECRET` tanımlı değilse sunucu açılmaz; kodda yedek bir secret yoktur.

## Klasör Yapısı

```
src/
  app.js                          Express uygulaması, middleware, route'lar, hata yakalayıcı
  server.js                       .env'i okur, secret'ı kontrol eder, veritabanına bağlanır, portu dinler
  seed.js                         Seed kullanıcısı ve örnek etkinlikleri ekler
  config/database.js              MongoDB bağlantısı
  middleware/auth.js              Authorization: Bearer <token> doğrulaması (requireAuth)
  models/user-model.js            User schema ve modeli (passwordHash yanıtlarda gizli)
  models/event-model.js           Event schema ve modeli (owner → User)
  data/seed-events.js             Seed verisi (2'si geçmiş tarihli)
  utils/date.js                   GG-AA-YYYY ↔ Date dönüşümü, bugünün başı
  routes/auth-routes.js           /auth adresleri
  routes/event-routes.js          /events adresleri
  controllers/auth-controller.js  Kayıt, giriş, ben kimim
  controllers/event-controller.js Etkinlik işlemleri ve sahiplik kontrolü
```

## REST Sözleşmesi

### Kimlik

| Method | Endpoint | Amaç | Token | Başarılı | Hata |
|---|---|---|---|---|---|
| POST | /auth/register | Yeni kullanıcı | - | 201 | 400, 409 |
| POST | /auth/login | Giriş, token al | - | 200 | 401 |
| GET | /auth/me | Token'ın sahibi | Gerekli | 200 | 401 |

Kayıt isteği ve yanıtı:

```json
{ "name": "Ayşe", "email": "ayse@ornek.com", "password": "gizli123" }
→ 201 { "_id": "...", "name": "Ayşe", "email": "ayse@ornek.com", "createdAt": "...", "updatedAt": "..." }
```

Giriş isteği ve yanıtı:

```json
{ "email": "ayse@ornek.com", "password": "gizli123" }
→ 200 { "token": "eyJhbGciOi...", "user": { "_id": "...", "name": "Ayşe", "email": "ayse@ornek.com" } }
```

- `name`, `email`, `password` zorunlu, parola en az 6 karakter (400). Aynı e-posta ikinci kez 409 alır; e-posta küçük harfe çevrilir ve boşlukları silinir.
- Parola veritabanında bcrypt hash olarak (`passwordHash`) tutulur. Hiçbir yanıtta `passwordHash` yoktur.
- Yanlış parola ve kayıtsız e-posta aynı yanıtı alır: `401 Invalid email or password`.
- Korumalı isteklerde başlık: `Authorization: Bearer <token>`. Token yoksa, bozuksa, başka bir secret'la imzalanmışsa, süresi dolmuşsa ya da `Bearer` öneki yoksa 401.

### Etkinlikler

| Method | Endpoint | Amaç | Token | Başarılı | Hata |
|---|---|---|---|---|---|
| GET | /health | Sunucu ayakta mı | - | 200 | - |
| GET | /events | Listeyi getir, tarihe göre sıralı | - | 200 | - |
| GET | /events?search=&category= | Başlıkta ara ve/veya kategoriye göre filtrele | - | 200 | - |
| GET | /events/upcoming | Bugün ve sonrası, en yakın önce | - | 200 | - |
| GET | /events/:id | Tek etkinlik | - | 200 | 404 |
| POST | /events | Yeni etkinlik | Gerekli | 201 | 400, 401 |
| PATCH | /events/:id | Sadece gönderilen alanları güncelle | Gerekli, sahibi | 200 · güncel kayıt | 400, 401, 403, 404 |
| DELETE | /events/:id | Sil | Gerekli, sahibi | 204 · gövde yok | 401, 403, 404 |

- Her etkinliğin bir `owner`'ı vardır (kullanıcının `_id`'si). `owner` body'den değil token'dan gelir; body'ye yazılan `owner` yok sayılır.
- Başkasının etkinliğini güncellemeye ya da silmeye çalışan 403 alır. Sıra: önce etkinlik bulunur (yoksa 404), sonra sahibi kontrol edilir (değilse 403).
- `:id` MongoDB'nin verdiği `_id` değeridir. Geçersiz ya da olmayan id her yerde 404 döner.
- **Tarih her yerde `GG-AA-YYYY`** biçimindedir (ör. `"15-10-2026"`). Veritabanında gerçek `Date` olarak tutulur. `"2026-12-20"` ya da `"31-02-2026"` gibi değerler 400 döner.
- Doğrulama kuralları schema'dadır: `title` (3-100 karakter), `category` (Seminer, Atölye, Söyleşi, Yarışma) ve `date` zorunludur.
- PATCH: boş body 400; `_id`, `owner`, `createdAt`, `updatedAt`, `__v` değiştirilemez (400). `$set` gibi MongoDB işleçleri ve `a.b` biçimli alanlar da 400 alır, böylece sahiplik atlatılamaz. POST'ta bu alanlar body'den yok sayılır.
- `search` büyük/küçük harf duyarsızdır; özel karakterler güvenle aranır. `/events/upcoming`, `/:id`'den önce tanımlıdır.
- Bozuk JSON gövdesi 400 (`Invalid JSON body`) alır. Sorgu parametreleri sadece metin olarak kabul edilir. Beklenmeyen hatalarda yanıt 500 olur, sunucu çalışmaya devam eder.

### Hata biçimi

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

## İstekler

- `requests/kampus-api.json`: Sprint 10 Postman koleksiyonu (27 istek, 55 test). A ve B kullanıcıları kaydolur ve giriş yapar; token'lar `tokenA` / `tokenB` koleksiyon değişkenlerine kaydedilir, istekler bunları **Bearer Token** olarak kullanır. Her çalıştırmada yeni e-postalar üretildiği için koleksiyon tekrar tekrar çalıştırılabilir.
- `requests/run-results.json`: Sprint 9 test collection'ının çalıştırma sonucu.

Terminalden test etmek için (backend açıkken):

```bash
npm i -g newman
newman run requests/kampus-api.json
```
