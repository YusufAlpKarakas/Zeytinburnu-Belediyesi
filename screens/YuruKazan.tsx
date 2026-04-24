import React, { useEffect, useState } from 'react'; 
import { StatusBar } from "expo-status-bar"; 
import { StyleSheet, Text, View, Button, Alert, ScrollView, Dimensions, Image, TouchableOpacity, Platform } from "react-native"; 
import * as WebBrowser from "expo-web-browser"; 
import * as Google from "expo-auth-session/providers/google"; 
import AsyncStorage from "@react-native-async-storage/async-storage"; 
import { makeRedirectUri, useAuthRequest, exchangeCodeAsync, TokenResponse, refreshAsync, } from "expo-auth-session"; 
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'; 

WebBrowser.maybeCompleteAuthSession(); 

const discovery = { 
  authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth", 
  tokenEndpoint: "https://oauth2.googleapis.com/token", 
  revocationEndpoint: "https://accounts.google.com/o/oauth2/revoke", 
}; 

const SCOPES = [ 
  "profile", 
  "email", 
  "openid", 
  "https://www.googleapis.com/auth/fitness.activity.read", 
 // "https://www.googleapis.com/auth/fitness.activity.write", 
 // "https://www.googleapis.com/auth/fitness.location.read", 
]; 

const REDIRECT_URI = makeRedirectUri({ scheme: "com.talhaakin.zeytinburnu", useProxy: false, }); 
const CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_OAUTH_ANDROID_CLIENT_ID!; 
const BELEDIYE_HEDEFLER_API = "https://api.zeytinburnu.bel.tr:17443/v1/adimsayar/hedefler"; 
const BELEDIYE_ADIM_GUNCELLE_API = "https://api.zeytinburnu.bel.tr:17443/v1/adimsayar/guncelle"; 
const HEDEF_ADIM = 200000; 
const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Istanbul"; 


export default function GoogleFitSignIn({ navigation }) { 
  useEffect(() => { 
    const checkLogin = async () => { 
      const token = await AsyncStorage.getItem('token'); 
      console.log("bu bir yürükazan tokeni", token)
      if (!token) { 
        navigation.replace('Login', { redirectTo: 'Zqr', hizmet_turu: 'zqr', }); 
      } 
    }; 
    checkLogin(); 
  }, []); 

const [stepCount, setStepCount] = useState<number | null>(null);
const [dailySteps, setDailySteps] = useState<{ date: string; steps: number }[]>([]);
const [accessToken, setAccessToken] = useState<string | null>(null);
const [odul, setOdul] = useState("");
const [resim, setResim] = useState("");



// useEffect ile kullanıcı verilerini yükle
// Google Fit sayfasında
const [kimlikNo, setKimlikNo] = useState<string>("");
const [cepTel, setCepTel] = useState<string>("");
const [token, setToken] = useState<string>("");
const [adi, setAdi] = useState<string>("");
const [dogumTarihi, setDogumTarihi] = useState<string>("");

// AsyncStorage’dan yükleme
const [userLoaded, setUserLoaded] = useState(false);

useEffect(() => {
  const loadUserData = async () => {
    const kNo = await AsyncStorage.getItem('kimlik_no');
    const cTel = await AsyncStorage.getItem('cep_tel');
    const tok = await AsyncStorage.getItem('token');
    const ad = await AsyncStorage.getItem('adi');
    const dT = await AsyncStorage.getItem('dogum_tarihi');

    setKimlikNo(kNo || '');
    setCepTel(cTel || '');
    setToken(tok || '');
    setAdi(ad || '');
    setDogumTarihi(dT || '');
    console.log('Kullanıcı verileri yüklendi:', { kNo, cTel, tok, ad, dT });
    setUserLoaded(true);
  };
  loadUserData();
}, []);







// accessToken ve kullanıcı bilgileri hazır olduktan sonra adım verilerini çek
useEffect(() => { 
  if (!accessToken || !userLoaded || !kimlikNo || !cepTel || !token) return;

  const fetchSteps = async () => {
    await fetchMonthToDateSteps(accessToken);
    await fetchDailySteps(accessToken, 7);
  };

  fetchSteps();
  const interval = setInterval(fetchSteps, 60_000);
  return () => clearInterval(interval);
}, [accessToken, userLoaded, kimlikNo, cepTel, token]);




  useEffect(() => { 
    fetch(BELEDIYE_HEDEFLER_API) 
      .then((res) => res.json()) 
      .then((data) => { 
        if (data.hata === 0 && data.veri && data.veri.length > 0) { 
          setOdul(data.veri[0].odul); 
          setResim(data.veri[0].resim_url); 
        } 
      }) 
      .catch((err) => console.error(err)); 
  }, []); 

  const [request, response, promptAsync] = useAuthRequest( 
    { 
      clientId: CLIENT_ID, 
      scopes: SCOPES, 
      redirectUri: REDIRECT_URI, 
      responseType: "code", 
      usePKCE: true, 
      extraParams: { 
        prompt: "consent", 
        access_type: "offline", 
      }, 
    }, 
    discovery 
  ); 

  const refreshAccessToken = async () => { 
    const refreshToken = await AsyncStorage.getItem("google_refresh_token"); 
    console.log("bu bir refresh toke", refreshAccessToken)
    if (!refreshToken) return null; 
    try { 
      const tokenResult = await refreshAsync( 
        { clientId: CLIENT_ID, refreshToken, }, 
        discovery 
      ); 
      if (tokenResult.accessToken) { 
        await AsyncStorage.setItem("google_access_token", tokenResult.accessToken); 
        setAccessToken(tokenResult.accessToken); 
        return tokenResult.accessToken; 
      } 
    } catch (err) { 
      console.error("❌ Refresh token yenileme hatası:", err); 
    } 
    return null; 
  }; 

  useEffect(() => { 
    const loadToken = async () => { 
      const savedToken = await AsyncStorage.getItem("google_access_token");
      console.log("Bu bir save tokendir",savedToken) 
      if (savedToken) { 
        setAccessToken(savedToken); 
        fetchHedefler(); 
      } else { 
        const newToken = await refreshAccessToken(); 
        if (newToken) fetchHedefler(); 
      } 
    }; 
    loadToken(); 
  }, []); 

  useEffect(() => { 
    if (response?.type === "success" && response.params?.code) { 
      const { code } = response.params; 
      exchangeCodeAsync( 
        { 
          clientId: CLIENT_ID, 
          code, 
          redirectUri: REDIRECT_URI, 
          extraParams: { code_verifier: request?.codeVerifier || "", }, 
        }, 
        discovery 
      ) 
      .then((tokenResponse: TokenResponse) => { 
        setAccessToken(tokenResponse.accessToken); 
        AsyncStorage.setItem("google_access_token", tokenResponse.accessToken); 
        if (tokenResponse.refreshToken) { 
          AsyncStorage.setItem("google_refresh_token", tokenResponse.refreshToken); 
        } 
        Alert.alert("Başarılı", "Google Fit bağlantısı kuruldu."); 
        fetchHedefler(); 
      }) 
      .catch((error) => { 
        console.error("❌ Token alma hatası:", error); 
        Alert.alert("Hata", "Token alınırken bir hata oluştu."); 
      }); 
    } else if (response?.type === "error") { 
      Alert.alert("Hata", "Giriş işlemi sırasında hata oluştu."); 
    } 
  }, [response]); 

  const handleLogout = async () => { 
    await AsyncStorage.removeItem("google_access_token"); 
    await AsyncStorage.removeItem("google_refresh_token"); 
    setAccessToken(null); 
    setStepCount(null); 
    setDailySteps([]); 
    Alert.alert("Çıkış Yapıldı", "Google Fit bağlantınız kapatıldı."); 
  }; 

  const sumStepsFromBucket = (bucket: any[]): number => { 
    let total = 0; 
    bucket?.forEach((b: any) => { 
      b.dataset?.forEach((ds: any) => { 
        ds.point?.forEach((pt: any) => { 
          const val = pt.value?.[0]; 
          if (val?.intVal != null) total += val.intVal; 
          else if (typeof val?.fpVal === "number") total += Math.round(val.fpVal); 
        }); 
      }); 
    }); 
    return total; 
  }; 

  const fetchMonthToDateSteps = async (token: string) => { 
    try { 
      const now = new Date(); 
      const start = new Date(now.getFullYear(), now.getMonth(), 1); 
      start.setHours(0, 0, 0, 0); 
      const end = new Date(); 

      const res = await fetch("https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate", { 
        method: "POST", 
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", }, 
        body: JSON.stringify({ 
          aggregateBy: [{ dataTypeName: "com.google.step_count.delta" }], 
          bucketByTime: { period: { type: "day", value: 1, timeZoneId: TIME_ZONE } }, 
          startTimeMillis: start.getTime(), 
          endTimeMillis: end.getTime(), 
        }), 
      }); 

      if (res.status === 401) { 
        console.warn("🔒 Token expired, refresh denenecek..."); 
        const newToken = await refreshAccessToken(); 
        if (newToken) return fetchMonthToDateSteps(newToken); 
        handleLogout(); 
        return; 
      } 

      const data = await res.json(); 
      const monthTotal = sumStepsFromBucket(data.bucket || []); 
      setStepCount(monthTotal); 
      sendAdimGuncelle(monthTotal); 
    } catch (err) { 
      console.error("Adım verisi çekilirken hata:", err); 
    } 
  }; 

  const fetchDailySteps = async (token: string, days: number = 7) => { 
    const end = new Date(); 
    end.setHours(23, 59, 59, 999); 
    const start = new Date(end); 
    start.setDate(end.getDate() - (days - 1)); 
    start.setHours(0, 0, 0, 0); 

    const res = await fetch("https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate", { 
      method: "POST", 
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, 
      body: JSON.stringify({ 
        aggregateBy: [{ dataTypeName: "com.google.step_count.delta" }], 
        bucketByTime: { period: { type: "day", value: 1, timeZoneId: TIME_ZONE } }, 
        startTimeMillis: start.getTime(), 
        endTimeMillis: end.getTime(), 
      }), 
    }); 

    if (res.status === 401) { 
      const newToken = await refreshAccessToken(); 
      if (newToken) return fetchDailySteps(newToken, days); 
      handleLogout(); 
      return; 
    } 

    const data = await res.json(); 
    const buckets: any[] = data.bucket || []; 
    const stepsArray = buckets.map((b: any) => { 
      let total = 0; 
      b.dataset?.forEach((ds: any) => { 
        ds.point?.forEach((pt: any) => { 
          const val = pt.value?.[0]; 
          if (val?.intVal != null) total += val.intVal; 
          else if (typeof val?.fpVal === "number") total += Math.round(val.fpVal); 
        }); 
      }); 
      const d = new Date(Number(b.startTimeMillis)); 
      const weekday = d.toLocaleDateString("tr-TR", { weekday: "short" }); 
      return { date: `${weekday}`, steps: total }; 
    }); 
    setDailySteps(stepsArray); 
  }; 

  const fetchHedefler = async () => { 
    try { 
      const res = await fetch(BELEDIYE_HEDEFLER_API); 
      const json = await res.json(); 
      if (json.hata === 0) { } 
    } catch (error) { 
      console.error("❌ Hedefler çekme hatası:", error); 
    } 
  }; 

const sendAdimGuncelle = async (adimSayisi: number) => {
  try {
    // AsyncStorage’dan kullanıcı bilgilerini al
    const kimlikNo = await AsyncStorage.getItem('kimlik_no');
    const cepTel = await AsyncStorage.getItem('cep_tel');
    const token = await AsyncStorage.getItem('token');
    const kisiId = await AsyncStorage.getItem('kisi_id');

    if (!kimlikNo || !cepTel || !token || !kisiId) {
      console.warn("⚠ Kullanıcı bilgileri eksik, adım güncellenemedi.");
      return;
    }

    const formData = new FormData();
    formData.append("adim_sayisi", adimSayisi.toString());
    formData.append("kimlik_no", kimlikNo);
    formData.append("cep_tel", cepTel);
    formData.append("token", token);
    formData.append("kisi_id", kisiId);

    console.log("📤 Gönderilecek adım verisi:", {
      adim_sayisi: adimSayisi,
      kimlik_no: kimlikNo,
      cep_tel: cepTel,
      token: token,
      kisiId: kisiId
    });

    const res = await fetch(BELEDIYE_ADIM_GUNCELLE_API, { method: "POST", body: formData });
    const data = await res.json();

    console.log("📥 Backend yanıtı:", data);

    if (data.hata === 0 && data.veri) {
      console.log("✅ Adım sayısı başarıyla gönderildi!");
    } else if (data.hata === 1 && data.hata_mesaj === "Kişinin adımsayar için kaydı bulunamamıştır") {
      console.warn("⚠ Kullanıcı adımsayar sistemine kayıtlı değil, adım güncellenemedi.");
    } else {
      console.warn("❌ Adım gönderilemedi:", data.hata_mesaj || "Bilinmeyen hata");
    }
  } catch (error) {
    console.error("❌ Adım güncelleme hatası:", error);
  }
};

  useEffect(() => { 
    if (!accessToken) return; 
    fetchMonthToDateSteps(accessToken); 
    fetchDailySteps(accessToken, 7); 
    const interval = setInterval(() => { 
      fetchMonthToDateSteps(accessToken); 
      fetchDailySteps(accessToken, 7); 
    }, 60_000); 
    return () => clearInterval(interval); 
  }, [accessToken]); 

  const dailyDataWithGoal = dailySteps.map((item) => ({ ...item, kalan: Math.max(HEDEF_ADIM - item.steps, 0), })); 
  const progressPct = stepCount != null && HEDEF_ADIM > 0 ? Math.max(0, Math.min(100, (stepCount / HEDEF_ADIM) * 100)) : 0; 

  const kazanildiMi = stepCount !== null && stepCount >= HEDEF_ADIM;


  return ( 
    <ScrollView contentContainerStyle={styles.container}> 
      <View style={styles.header}> 
        <TouchableOpacity
           onPress={() => navigation.navigate('DrawerScreens', { screen: 'Anasayfa' })}
        >
          <Icon name="arrow-left" size={24} color="black" />
        </TouchableOpacity>
        <Text style={{ fontFamily: "Montserrat-Regular", fontSize: 18 }}>Yürü Kazan</Text> 
      </View> 

      {!accessToken && ( <> 
        <Text style={styles.title}>Google Fit Girişi</Text> 
        <Button title="Google ile Giriş Yap" onPress={() => promptAsync()} disabled={!request} /> 
      </> )} 

      {stepCount !== null && ( <> 
        <View style={styles.stepBox}> 
          <Icon name="walk" size={50} color="#c0c0c0ff" /> 
          <Text style={{ fontSize: 32, fontWeight: "bold" }}> 
            {dailySteps?.length > 0 ? dailySteps[dailySteps.length - 1].steps : 0} 
          </Text> 
          <Text style={styles.stepText}>bugün atılan adım</Text> 
          <View style={styles.progressContainer}> 
            <View style={{ width: `${progressPct}%`, height: "100%", backgroundColor: "#00e200ff", borderRadius: 6, position: "relative" }}> 
              <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: "#00e200ff", position: "absolute", right: -8, top: -4 }} /> 
            </View> 
          </View> 
          <View style={{ flexDirection: "row", justifyContent: "center", width: "100%", marginTop: 10 }}> 
            <View style={{ alignItems: "center", paddingHorizontal: 20 }}> 
              <Icon name="shoe-print" size={32} color="#00e200ff" /> 
              <Text style={{ fontSize: 24, fontFamily: "Montserrat-Bold" }}>{stepCount}</Text> 
              <Text style={{ fontSize: 12, fontFamily: "Montserrat-Regular" }}>bu ay atılan adım</Text> 
            </View> 
            <View style={{ alignItems: "center", paddingHorizontal: 20 }}> 
              <Icon name="bullseye-arrow" size={32} color="#00e200ff" /> 
              <Text style={{ fontSize: 24, fontFamily: "Montserrat-Bold" }}>{HEDEF_ADIM}</Text> 
              <Text style={{ fontSize: 12, fontFamily: "Montserrat-Regular" }}>toplam adım hedefi</Text> 
            </View> 
          </View> 
        </View> 

        <View style={styles.rewardBox}> 
          <Text style={{ fontSize: 16, fontFamily: "Montserrat-Bold", textAlign: "left", marginRight: 80, color: "#fff" }}> 
            Ayın Ödülü: {odul} 
          </Text> 
          {resim && <Image source={{ uri: resim }} style={{ width: 120, height: 120, borderRadius: 25, position: "absolute", top: "-100%", left: "80%" }} />} 
        </View> 
      </> )} 
{ kazanildiMi && (
  <View style={{ marginTop: 10, alignItems: "center" }}>
    <Text style={{ fontSize: 16, fontFamily: "Montserrat-Bold", color: "gold" }}>
      🎉 Tebrikler! Ödülü Kazandınız 🎉
    </Text>
    {resim ? (
      <Image source={{ uri: resim }} style={{ width: 120, height: 120, borderRadius: 25, marginTop: 10 }} />
    ) : null}
    <Text style={{ fontSize: 16, fontFamily: "Montserrat-Bold", color: "#fff", marginTop: 5 }}>
      Ödül: {odul}
    </Text>
  </View>
)}

      

      {dailyDataWithGoal.length > 0 && ( 
        <View style={styles.graphBox}> 
          <Text style={{ fontSize: 18, fontFamily: "Montserrat-Bold", marginBottom: 10 }}> Son 7 Günlük Adım Grafiği </Text> 
          <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", height: 180, width: "100%" }}> 
            {dailyDataWithGoal.map((dayItem, index) => { 
              const maxSteps = Math.max(...dailyDataWithGoal.map((d) => d.steps), 1); 
              const barHeight = (dayItem.steps / maxSteps) * 150; 
              return ( 
                <View key={index} style={{ alignItems: "center", width: `${100 / dailyDataWithGoal.length}%` }}> 
                  <Text style={{ fontSize: 12, marginBottom: 4 }}>{dayItem.steps}</Text> 
                  <View style={{ width: 24, height: barHeight, backgroundColor: "#ff9800", borderRadius: 6 }} /> 
                  <Text style={{ fontSize: 12, marginTop: 4 }}>{dayItem.date}</Text> 
                </View> 
              ); 
            })} 
          </View> 
        </View> 
      )} 

      {accessToken && ( <View style={{ marginTop: 30 }}> 
        <Button title="Çıkış Yap" color="red" onPress={handleLogout} /> 
      </View> )} 
    </ScrollView> 
  ); 
}


const styles = StyleSheet.create({
  container: { flexGrow: 1, alignItems: "center", backgroundColor: "#fbfbfb", paddingBottom: 80 },
  header: {
    height: Platform.OS === "android" ? 90 : 100,
    paddingTop: Platform.OS === 'android' ? 30 : 40,
    width: "100%",
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fbfbfb",
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 6,
    zIndex: 1,
  },
  backText: { fontFamily: "Montserrat-Bold", color: 'black', fontSize: 18, fontWeight: 'bold', padding: 5 },
  title: { fontSize: 20, marginBottom: 20, fontFamily: "Montserrat-Regular" },
  stepText: { fontSize: 14, color: "#c0c0c0ff", fontFamily: "Montserrat-Regular" },
  stepBox: { backgroundColor: "#fff", paddingHorizontal: 10, paddingVertical: 20, borderRadius: 8, width: "90%", marginTop: 20, alignItems: "center", justifyContent: "center", shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.22, shadowRadius: 2.22, elevation: 3 },
  progressContainer: { marginTop: 10, width: "90%", height: 12, backgroundColor: "#eee", borderRadius: 6, overflow: "hidden" },
  rewardBox: { marginTop: 20, backgroundColor: "#00e200ff", padding: 20, borderRadius: 8, width: "90%", alignItems: "center", shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.22, shadowRadius: 2.22, elevation: 3, position: "relative", flexDirection: "row" },
  graphBox: { marginTop: 20, backgroundColor: "#fff", padding: 20, borderRadius: 8, width: "90%", alignItems: "center", shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.22, shadowRadius: 2.22, elevation: 3 },
});
