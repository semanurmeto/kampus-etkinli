# Kampüs Etkinlikleri API

Kampüs etkinliklerini JSON olarak veren Express REST API. Veriler şimdilik bellekte tutulur; sunucu yeniden başlayınca POST ile eklenen kayıtlar silinir.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Sunucu `http://localhost:3000` adresinde açılır. Sağlık kontrolü: `GET /health`.

## Ortam Değişkenleri

| Değişken | Açıklama | Varsayılan |
|---|---|---|
| PORT | Sunucunun dinleyeceği port | 3000 |

Gerçek değerler `.env` dosyasında durur ve GitHub'a gönderilmez. Hangi değişkenlerin gerektiği `.env.example` dosyasında yazılıdır.

## REST Sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
|---|---|---|---|---|---|
| GET | /events | Listeyi getir (`?category=` ile filtrelenebilir) | 200 | - | Bu sprint |
| GET | /events/:id | Tek etkinlik | 200 | 404 | Bu sprint |
| POST | /events | Yeni etkinlik | 201 | 400 | Bu sprint |
| PATCH | /events/:id | Güncelle | 200 | 400, 404 | Sprint 9 |
| DELETE | /events/:id | Sil | 204 | 404 | Sprint 9 |

POST isteğinde `title`, `category` ve `date` alanları zorunludur.

### Hata biçimi

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

## İstekler

Postman koleksiyonu: `requests/kampus-api.json` (6 istek).
