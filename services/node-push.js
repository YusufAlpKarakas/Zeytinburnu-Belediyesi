// Gerekli modülleri yükle
const express = require('express');
const fetch = require('node-fetch'); // npm install node-fetch@2
const app = express();
const PORT = 17443;

// JSON gövdesi ayrıştırma
app.use(express.json());

// CORS ayarı (şimdilik test için tüm domainlere izin ver)

const cors = require('cors');

const allowedOrigins = [
  'https://www.domain.com',//buna kendi domainimizi ekleyceğiz
  'http://localhost:3000'];

app.use(cors({
  origin: function(origin, callback){
    if(!origin) return callback(null, true); // mobil uygulama veya curl gibi origin yoksa izin verme
    if(allowedOrigins.indexOf(origin) === -1){
      var msg = 'CORS policy: Bu origin izinli değil.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  }
}));
// Örnek cihaz tokenlarını çeken API
const API_CIHAZ_LISTE = 'https://api.zeytinburnu.bel.tr:17443/v1/cihazlar/liste';

// Sadece geçerli Expo tokenlarını filtrele
async function getTokens() {
  try {
    const response = await fetch(API_CIHAZ_LISTE);
    if (!response.ok) {
      console.error(`Token API hatası: ${response.status} ${response.statusText}`);
      return [];
    }

    const data = await response.json();
    if (data.hata === 0 && Array.isArray(data.cihazlar)) {
      const validTokens = data.cihazlar
        .map(c => c.notToken)
        .filter(token => typeof token === 'string' && token.startsWith('ExponentPushToken['));
      
      if (validTokens.length === 0) {
        console.warn('Uygun formatta Expo push token bulunamadı.');
      }

      return validTokens;
    } else {
      console.warn('Beklenmeyen cihaz listesi formatı.');
      return [];
    }
  } catch (err) {
    console.error('Token alınırken hata:', err);
    return [];
  }
}

// Push bildirimi gönder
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

    const json = await response.json();
    console.log(`[✔] Push gönderildi (${token.slice(0, 10)}...):`, json);
    return json;
  } catch (err) {
    console.error(`[×] Push hatası (${token.slice(0, 10)}...):`, err);
    return null;
  }
}

// WordPress’ten çağrılacak endpoint
app.post('/send-notification', async (req, res) => {
  const { screen, id, title, body } = req.body;

  if (!screen || !id || !title || !body) {
    console.warn('Eksik veri:', req.body);
    return res.status(400).json({ success: false, message: 'screen, id, title, body zorunludur.' });
  }

  const message = {
    title,
    body,
    data: {
      screen,
      id,
      refreshDevices: 'true',
    },
  };

  try {
    const tokens = await getTokens();
    if (tokens.length === 0) {
      console.log('Gönderilecek token yok.');
      return res.json({ success: true, message: 'Token bulunamadı, bildirim gönderilmedi.' });
    }

    const results = await Promise.allSettled(tokens.map(t => sendPushNotification(t, message)));
    const successCount = results.filter(r => r.status === 'fulfilled').length;

    return res.json({ success: true, message: `${successCount}/${tokens.length} push bildirimi gönderildi.` });
  } catch (err) {
    console.error('Bildirim gönderme hatası:', err);
    return res.status(500).json({ success: false, message: 'Sunucu hatası.' });
  }
});

// Sunucuyu başlat
app.listen(PORT, () => {
  console.log(`🚀 Bildirim sunucusu http://localhost:${PORT} üzerinde çalışıyor.`);
});
