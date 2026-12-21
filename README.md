<div align="center">

# Roomzy — Otel Arama ve Keşif Platformu

**Senin odan, senin mevsimin.**

[![Canlı site](https://img.shields.io/badge/ROOMZY-CANLI%20S%C4%B0TE-54ead7?style=for-the-badge&labelColor=10293e)](https://roomzy.runasp.net/)
[![Tanıtım videosu](https://img.shields.io/badge/TANITIM-44%20SN-9ee7fc?style=for-the-badge&labelColor=10293e)](docs/roomzy/Roomzy.mp4?raw=true)

</div>

Roomzy, **ASP.NET Core MVC** ve **RapidAPI** kullanılarak geliştirilen, kullanıcıların farklı destinasyonlardaki otelleri araştırabileceği, fiyatları karşılaştırabileceği ve konaklama seçeneklerini inceleyebileceği bir web uygulamasıdır.

Booking COM API entegrasyonu ile otel bilgileri, fiyatlar, değerlendirmeler, oda seçenekleri ve fotoğraflar dinamik olarak sunulmaktadır. Projede dış API entegrasyonu, servis tabanlı mimari, önbellekleme ve istek kotası yönetimi birlikte ele alınmıştır.

🌐 **Canlı uygulama:** [roomzy.runasp.net](https://roomzy.runasp.net/)

🎬 **Proje tanıtım videosu:** [Roomzy.mp4](docs/roomzy/Roomzy.mp4?raw=true)

> Roomzy bir otel arama ve keşif uygulamasıdır. Rezervasyon ve ödeme işlemleri proje kapsamı dışındadır.

---

## 🛠️ Kullanılan Teknolojiler

| Teknoloji | Kullanım amacı |
| --- | --- |
| C# / .NET 10 | Uygulama geliştirme |
| ASP.NET Core MVC / Razor | Sunucu tarafı ve kullanıcı arayüzü |
| RapidAPI – Booking COM | Otel ve destinasyon verilerinin alınması |
| IHttpClientFactory | HTTP istemcilerinin yönetimi |
| Dependency Injection | Servis bağımlılıklarının yönetimi |
| Options Pattern | Uygulama ayarlarının yönetimi |
| IMemoryCache | API yanıtlarının önbelleğe alınması |
| HTML, CSS, JavaScript | Etkileşimli ve responsive arayüz |
| MonsterASP.NET / IIS | Canlı ortamda yayınlama |

---

## 🏔️ Ana Sayfa ve Mevsimsel Tema Sistemi

Roomzy, kullanıcıların konaklama tarihine göre değişen dinamik bir ana sayfa tasarımına sahiptir. Arka plan, renk paleti, animasyonlar ve öne çıkan rotalar seçilen mevsime uyum sağlar.

- **Otomatik mod:** Giriş tarihinin ayına göre yaz veya kış temasını belirler. Mayıs–ekim döneminde yaz, kasım–nisan döneminde kış teması kullanılır.
- **Kış modu:** Alpler temalı arka plan, kar animasyonu ve kış rotaları.
- **Yaz modu:** Maldivler temalı arka plan, su yansıması animasyonu ve yaz rotaları.
- Kullanıcı temayı manuel olarak seçebilir ve animasyonları duraklatabilir. Tema tercihi tarayıcıda saklanır.

### ❄️ Kış Teması

![Roomzy kış temalı ana sayfa](docs/roomzy/kis.webp)

### ☀️ Yaz Teması

![Roomzy yaz temalı ana sayfa](docs/roomzy/yaz.webp)

---

## 🔍 Otel Arama ve Dinamik Konum Önerileri

Kullanıcılar şehir veya bölge adı yazarak arama yapabilir. Girilen metne göre API üzerinden konum önerileri getirilir ve seçilen destinasyon için oteller listelenir.

Arama sırasında;

- Şehir, bölge veya havalimanı
- Giriş ve çıkış tarihi
- Yetişkin ve çocuk sayısı
- Oda sayısı
- Para birimi

gibi kriterler belirlenebilir.

![Oslo için dinamik konum önerileri](docs/roomzy/konum.webp)

---

## 🏨 Otel Listeleme, Filtreleme ve Sıralama

Arama sonuçları otellerin fotoğrafları, yıldız sayıları, değerlendirme puanları ve konaklama fiyatları ile birlikte gösterilir.

Kullanıcılar mevcut sonuç sayfasındaki otelleri;

- Otel adına
- En yüksek brüt fiyata
- En az yıldız sayısına
- En düşük değerlendirme puanına
- Favorilere eklenme durumuna

göre filtreleyebilir. Sıralama seçenekleri ve liste/kart görünümü ile otelleri karşılaştırabilir.

![Oslo otel arama sonuçları ve filtreleme ekranı](docs/roomzy/oslo.webp)

---

## 🛏️ Otel Detayları ve Oda Bilgileri

Otel detay sayfası, kullanıcıların tercih ettikleri tesis hakkında daha kapsamlı bilgi edinmesini sağlar.

Bu ekran üzerinden;

- Otel fotoğrafları ve fotoğraf galerisi
- Tesis olanakları
- Adres ve harita bağlantısı
- Değerlendirme puanı
- Konaklama tarihleri ve misafir bilgileri
- Gecelik fiyat, vergi ve toplam konaklama tutarı

görüntülenebilir.

### 📸 Otel Detay ve Fotoğraf Galerisi

![Otel detayları, fotoğraf galerisi ve konaklama özeti](docs/roomzy/galeri.webp)

### 🛌 Uygun Odalar ve Konaklama Özeti

Oda bilgileri API üzerinden alınan yatak düzeni, kapasite, fiyat ve varsa ek ücret bilgileriyle sunulur.

![Uygun odalar, tesis olanakları ve konaklama bilgileri](docs/roomzy/oda.webp)

---

## ❤️ Favori Oteller

Kullanıcılar beğendikleri otelleri favorilerine ekleyebilir. Favori tercihleri tarayıcının Local Storage alanında saklanır ve tekrar ziyaret edildiğinde korunur. **Sadece favoriler** filtresi ile mevcut sonuç sayfasındaki favori oteller görüntülenebilir.

![Zermatt otelleri ve favori otel seçimi](docs/roomzy/zermatt.webp)

---

## 📱 Mobil Uyumlu Tasarım

Roomzy, masaüstü ve mobil cihazlarda kullanılabilecek responsive bir arayüze sahiptir. Arama formu, otel kartları ve filtreleme seçenekleri ekran boyutuna göre uyarlanır.

<p align="center">
  <img src="docs/roomzy/mobil-ana.webp" width="36%" alt="Roomzy mobil ana sayfa">
  &nbsp;&nbsp;
  <img src="docs/roomzy/mobil-liste.webp" width="36%" alt="Roomzy mobil otel listeleme ekranı">
</p>

---

## ⚙️ Proje Mimarisi ve API Entegrasyonu

Uygulama ASP.NET Core MVC mimarisi kullanılarak geliştirilmiştir. API ile iletişim, controller sınıflarından ayrılarak servis katmanında yönetilmektedir.

- **Controllers:** Kullanıcı isteklerinin karşılanması ve ilgili görünümlerin döndürülmesi.
- **Services:** Booking API ile iletişim, veri işleme ve uygulama iş mantığı.
- **DTOs:** API üzerinden alınan JSON verilerinin uygulamada kullanılacak nesnelere dönüştürülmesi.
- **ViewModels:** Görünümlerde ihtiyaç duyulan verilerin taşınması.
- **Options:** API ve uygulama yapılandırmalarının yönetilmesi.
- **Views:** Razor ile kullanıcı arayüzünün oluşturulması.

Controller sınıfları, Dependency Injection ile sağlanan `IBookingService` arayüzünü kullanır. `BookingService` ise `IHttpClientFactory` üzerinden oluşturulan `BookingApi` isimli HTTP istemcisi ile RapidAPI hizmetine bağlanır.

### API Uç Noktaları ve Önbellekleme

| İşlem | API uç noktası | Önbellek süresi |
| --- | --- | --- |
| Konum önerileri | `stays/auto-complete` | 24 saat |
| Otel arama | `stays/search` | 10 dakika |
| Otel ve oda detayları | `stays/detail` | 15 dakika |

`IMemoryCache` kullanılarak tekrarlanan sorgular için dış API'ye gönderilen istek sayısının azaltılması amaçlanmıştır.

### API Kota Yönetimi ve Demo Modu

- Canlı uygulama öncelikli olarak gerçek API verileriyle çalışır.
- Dış API'ye gönderilen başarılı ve başarısız istek denemeleri son 31 günlük süre için takip edilir. Uygulamanın varsayılan sınırı 450 istektir.
- Kota dolduğunda veya kota sayacı dosyasına erişilemediğinde demo modu devreye girer. Bu modda temsili fiyatlar, tesisler ve müsaitlik bilgileri açık bir uyarı ile gösterilir.
- Bellek önbelleği uygulama yeniden başlatıldığında temizlenir. Kota sayaç dosyası korunduğu sürece önceki istekler takip edilmeye devam eder. Sayaç tek uygulama süreci için tasarlanmıştır ve sağlayıcının fatura döneminden bağımsızdır.
- API anahtarı kaynak koda eklenmeden, yerelde User Secrets ve canlı ortamda sunucu ortam değişkenleri ile yönetilir.

---

<details>
<summary><strong>💻 İsteğe Bağlı — Yerel Kurulum</strong></summary>

Projeyi yerel ortamda çalıştırmak için .NET 10 SDK ve Git gereklidir.

```bash
git clone https://github.com/berkantgll/Roomzy.git
cd Roomzy/RapidApi.Web
dotnet run
```

Terminalde gösterilen adresi tarayıcıda açın. Varsayılan demo modunda API anahtarı gerekmez.

Gerçek API verileriyle çalışmak isterseniz RapidAPI üzerinden `booking-com18.p.rapidapi.com` hizmetine erişim sağlayan kendi API anahtarınızı Visual Studio'da **Manage User Secrets** aracılığıyla tanımlayın:

```json
{
  "RapidApi:ApiKey": "KENDI_API_ANAHTARINIZ",
  "BookingSettings:UseDemoMode": false
}
```

User Secrets kullanırken uygulamayı Development ortamında çalıştırın. API anahtarınızı GitHub'a yüklemeyin.

</details>

---

## 👨‍💻 Geliştirici

**[Berkant Gülel](https://github.com/berkantgll)**

[GitHub Profili](https://github.com/berkantgll) · [Canlı Uygulama](https://roomzy.runasp.net/)

