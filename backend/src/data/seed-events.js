// npm run seed ile veritabanına eklenen örnek etkinlikler (id yok, MongoDB _id verir)
export const seedEvents = [
  {
    title: "Girişimcilik ve Startup Semineri",
    category: "Seminer",
    capacity: 80,
    date: "18-11-2026",
    time: "13:30",
    location: "C Blok Konferans Salonu",
    description: "Öğrenciyken şirket kuran mezunlar fikirden ilk yatırıma uzanan süreci anlatıyor."
  },
  {
    title: "Fotoğrafçılık Atölyesi",
    category: "Atölye",
    capacity: 15,
    date: "26-11-2026",
    time: "11:00",
    location: "Güzel Sanatlar Stüdyosu",
    description: "Işık, kadraj ve pozlama temelleri; telefon kamerasıyla kampüste uygulamalı çekim."
  },
  {
    title: "Oyun Geliştirme Söyleşisi",
    category: "Söyleşi",
    capacity: 60,
    date: "15-12-2026",
    time: "15:00",
    location: "Kütüphane Etkinlik Alanı",
    description: "Bağımsız bir oyun stüdyosunun kurucusuyla ilk oyunu yayınlama deneyimi üzerine sohbet."
  },
  {
    title: "Mobil Uygulama Atölyesi",
    category: "Atölye",
    capacity: 25,
    date: "18-12-2026",
    time: "10:30",
    location: "Mühendislik Lab 3",
    description: "React Native ile adım adım basit bir yapılacaklar listesi uygulaması geliştiriyoruz."
  },
  {
    title: "Kampüs Hackathonu",
    category: "Yarışma",
    capacity: 50,
    date: "22-12-2026",
    time: "09:30",
    location: "Teknokent Toplantı Salonu",
    description: "Takımlar 24 saatte kampüs hayatını kolaylaştıran bir prototip çıkarıyor; jüri ödülü var."
  },
  {
    title: "Veri Bilimine Giriş Semineri",
    category: "Seminer",
    capacity: 90,
    date: "29-12-2026",
    time: "14:00",
    location: "Merkez Amfi",
    description: "Veri toplama, temizleme ve görselleştirme adımları gerçek kampüs verileriyle anlatılıyor."
  }
];
