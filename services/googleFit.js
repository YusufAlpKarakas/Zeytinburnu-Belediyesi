//ÖNEMSİZ SAYFA TEST İÇİN KULLANILDI BACKEND İÇİN


// Gerekli modülleri içe aktarın
const express = require('express'); // Express.js web çerçevesi
const bodyParser = require('body-parser'); // Gelen istek gövdelerini ayrıştırmak için
const fetch = require('node-fetch'); // Node.js'te fetch API'sini kullanmak için (npm install node-fetch)

// Express uygulamasını başlatın
const app = express();
// Sunucunun dinleyeceği port numarası. Canlı ortamda genellikle 80 veya 443 kullanılır.
// Test için 3000 veya başka bir boş port kullanabilirsiniz.
const PORT = 3000; 

app.use(bodyParser.json());

// CORS (Cross-Origin Resource Sharing) ayarları
// Bu, WordPress gibi farklı bir kaynaktan gelen isteklerin sunucu tarafından kabul edilmesini sağlar.
// Güvenlik için, canlı ortamda '*' yerine sadece WordPress sitenizin domainini belirtmelisiniz.
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*'); // Tüm kaynaklardan gelen isteklere izin ver
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS'); // İzin verilen HTTP metotları
  next();
});


const API_CIHAZ_LISTE = 'https://api.zeytinburnu.bel.tr:17443/v1/cihazlar/liste';

/**
 * API'den kayıtlı tüm Expo Push Token'larını çeker.
 * @returns {Promise<string[]>} Expo Push Token'larının bir dizisi.
 */
async function getTokens() {
  try {
    const response = await fetch(API_CIHAZ_LISTE);
    if (!response.ok) {
      console.error(Token API hatası: ${response.status} ${response.statusText});
      return [];
    }
    const data = await response.json();
    if (data.hata === 0 && Array.isArray(data.cihazlar)) {
      // Sadece 'notToken' alanını alıyoruz
      return data.cihazlar.map(c => c.notToken);
    }
    console.warn('Cihaz listesi API yanıtında beklenmeyen format veya "cihazlar" alanı eksik.');
    return [];
  } catch (error) {
    console.error('Tokenları çekerken hata oluştu:', error);
    return [];
  }
}

/**
 * Belirli bir Expo Push Token'ına bildirim gönderir.
 * @param {string} token - Bildirimin gönderileceği Expo Push Token'ı.
 * @param {object} message - Bildirim başlığı, içeriği ve verisini içeren obje.
 * @param {string} message.title - Bildirim başlığı.
 * @param {string} message.body - Bildirim içeriği.
 * @param {object} message.data - Bildirimle birlikte gönderilecek özel veri (örn: screen, id).
 */
async function sendPushNotification(token, message) {
  const body = {
    to: token,
    sound: 'default', 
    title: message.title, 
    body: message.body, 
    data: message.data, 
  };

  try {
    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const resJson = await response.json();
    console.log(Push response for token ${token.substring(0, 10)}...:, resJson);
    return resJson; 
  } catch (error) {
    console.error(Push bildirim gönderilirken hata oluştu (token: ${token.substring(0, 10)}...):, error);
    throw error; 
  }
}

/**
 * Tüm kayıtlı cihazlara push bildirimleri gönderen API endpoint'i.
 * WordPress'ten POST isteği ile çağrılacak.
 * İstek gövdesi: { screen: string, id: string, title: string, body: string }
 */
app.post('/send-notification', async (req, res) => {
  const { screen, id, title, body } = req.body; // WordPress'ten gelecek veriler

  // Gerekli parametrelerin kontrolü
  if (!screen || !id || !title || !body) {
    console.warn('Eksik parametreler ile bildirim isteği alındı:', req.body);
    return res.status(400).json({ success: false, message: 'Eksik parametreler: screen, id, title, body gerekli.' });
  }

  try {
    const tokens = await getTokens(); // Tüm cihaz token'larını al
    if (tokens.length === 0) {
      console.log('Gönderilecek token bulunamadı.');
      return res.status(200).json({ success: true, message: 'Gönderilecek cihaz bulunamadı, bildirim gönderilmedi.' });
    }

    const message = {
      title: title,
      body: body,
      data: {
        screen: screen,
        id: id,
        refreshDevices: 'true' 
      },
    };

    const sendPromises = tokens.map(token => sendPushNotification(token, message));
    await Promise.allSettled(sendPromises);

    res.json({ success: true, message: `${tokens.length} cihaza bildirim gönderme işlemi başlatıldı.` });
  } catch (error) {
    console.error('Bildirim gönderme API hatası:', error);
    res.status(500).json({ success: false, message: 'Bildirim gönderme sırasında bir hata oluştu.' });
  }
});

// Sunucuyu belirtilen portta başlatın, şuan için localde çalıştım.
app.listen(PORT, () => {
  console.log(`Node.js bildirim sunucusu http://localhost:${PORT} adresinde çalışıyor`);
});