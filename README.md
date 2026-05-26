# Kahve Admin Paneli

Python + Flask + SQLite + Tailwind CSS ile yapılmış tam özellikli admin paneli.

## Özellikler

✅ **Menü Yönetimi**
- Ürün ekleme/düzenleme/silme
- Kategori bazlı sıralama
- Çok satanlar ve indirimli ürünler
- Fiyat ve stok yönetimi

✅ **Rezervasyon Yönetimi**
- Gelen rezervasyonları görüntüleme
- Onaylama/iptal etme
- Durum takibi

✅ **İletişim Mesajları**
- Gelen mesajları görüntüleme
- Okundu işaretleme

✅ **Site Ayarları**
- Site başlığı ve açıklaması
- İletişim bilgileri (adres, telefon, eposta)
- Çalışma saatleri
- Sosyal medya bağlantıları

✅ **Galeri Yönetimi**
- Müşteri fotoğrafları ve yorumları
- Puanlama sistemi

✅ **Güvenlik**
- Kullanıcı giriş sistemi
- Şifre hashleme
- CSRF koruması

## Kurulum

1. Python 3.8+ yüklü olduğundan emin olun
2. `setup.bat` dosyasını çalıştırın veya manuel olarak:
   ```bash
   pip install -r requirements.txt
   ```

3. Uygulamayı başlatın:
   ```bash
   python app.py
   ```

## Erişim

- **Ana Site kahve ana sitesi*: http:/localhost:5000
- **Admin Paneli**: http://localhost:5000/admin
http://localhost:5000/admin/login
- **Varsayılan Giriş**: admin / admin123

## Proje Yapısı

```
├── app.py              # Ana Flask uygulaması
├── kahve.db            # SQLite veritabanı (otomatik oluşur)
├── requirements.txt    # Python bağımlılıkları
├── setup.bat           # Otomatik kurulum scripti
├── templates/
│   └── admin/          # Admin paneli şablonları
└── static/
    ├── dönme.html      # Ana site
    ├── dönme.css       # Stil dosyaları
    └── dönme.js        # Javascript dosyaları
```

## API Endpoints

- `GET /api/menu` - Menü öğelerini JSON olarak döndürür
- `GET /api/settings` - Site ayarlarını döndürür
- `GET /api/gallery` - Galeri öğelerini döndürür
- `POST /api/reservation` - Yeni rezervasyon oluşturur
- `POST /api/contact` - Yeni iletişim mesajı oluşturur

## Özelleştirme

- Admin panel renkleri: `templates/admin/base.html` içinde tailwind configinden düzenleyebilirsiniz
- Veritabanı alanları: `app.py` içinde model tanımlarından ekleme/çıkarma yapabilirsiniz
- Yeni modüller eklemek için yeni route'lar oluşturabilirsiniz

## Güvenlik Notları

- Canlıya almadan önce `SECRET_KEY` değerini değiştirin
- Admin şifresini mutlaka değiştirin
- SQLite yerine production'da PostgreSQL/MySQL kullanın
- HTTPS kullanın