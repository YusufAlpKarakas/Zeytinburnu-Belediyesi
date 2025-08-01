import * as React from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View, Button, Alert, Image, ScrollView, ActivityIndicator } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as AuthSession from 'expo-auth-session';
import Constants from 'expo-constants';

WebBrowser.maybeCompleteAuthSession();
console.log("WebBrowser.maybeCompleteAuthSession() called.");


const actualScheme = Constants.expoConfig?.scheme;
const redirectUri = AuthSession.makeRedirectUri({
  scheme: actualScheme,
  path: 'expo-development-client',
  useProxy: false,
});
console.log("Defined redirectUri (from AuthSession.makeRedirectUri):", redirectUri);
console.log("Actual scheme from app.json (used in makeRedirectUri):", actualScheme);


export default function YuruKazan() {
  console.log("YuruKazan component rendered.");

  const [userInfo, setUserInfo] = React.useState(null);
  const [monthlySteps, setMonthlySteps] = React.useState(null);
  const [isLoadingSteps, setIsLoadingSteps] = React.useState(false);
  console.log("Initial userInfo state:", userInfo);
  console.log("Initial monthlySteps state:", monthlySteps);

const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: "855163447881-1f7rpaog6c216rg99mdbbcrple209lf6.apps.googleusercontent.com",
    scopes: [
      "profile",
      "email",
      "openid",
      "https://www.googleapis.com/auth/fitness.activity.read"
    ],
    redirectUri: redirectUri,
  });
  console.log("Google.useAuthRequest hook initialized.");
  console.log("Current request object:", request);
  console.log("Current response object:", response);

  const fetchMonthlyStepData = async (token) => {
    console.log("fetchMonthlyStepData function called with token:", token ? "Token provided" : "No token");
    if (!token) {
      console.log("fetchMonthlyStepData: No token provided, returning.");
      return;
    }

    setIsLoadingSteps(true);
    setMonthlySteps(null); 

    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999); 

      const startTimeMillis = startOfMonth.getTime();
      const endTimeMillis = endOfMonth.getTime();

      console.log(`fetchMonthlyStepData: Fetching steps from ${startOfMonth.toLocaleDateString()} to ${endOfMonth.toLocaleDateString()}`);
      console.log("fetchMonthlyStepData: Attempting to fetch step data from Google Fit API...");

      const fitApiResponse = await fetch(
        "https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate",
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            aggregateBy: [{
              dataTypeName: "com.google.step_count.delta",
              dataSourceId: "raw:com.google.step_count.delta:com.google.android.apps.fitness:user_input" 
            }],
            bucketByTime: { durationMillis: 86400000 }, 
            startTimeMillis: startTimeMillis,
            endTimeMillis: endTimeMillis,
          }),
        }
      );
      console.log("fetchMonthlyStepData: Google Fit API response status:", fitApiResponse.status);

      if (!fitApiResponse.ok) {
        const errorText = await fitApiResponse.text();
        console.error("fetchMonthlyStepData: Google Fit API response not OK. Error:", errorText);
        Alert.alert("Google Fit Error", `Failed to fetch step data: ${fitApiResponse.status} ${errorText}`);
        return;
      }

      const data = await fitApiResponse.json();
      console.log("fetchMonthlyStepData: Fetched Google Fit data:", data);

      const stepsData = data.bucket?.map(bucket => {
        const date = new Date(parseInt(bucket.startTimeMillis));
        const steps = bucket.dataset[0]?.point[0]?.value[0]?.intVal || 0;
        return { date: date.toLocaleDateString(), steps: steps };
      }) || [];

      setMonthlySteps(stepsData);
      console.log("fetchMonthlyStepData: monthlySteps state updated to:", stepsData);

    } catch (error) {
      console.error("Error fetching Google Fit data:", error);
      Alert.alert("Google Fit Error", "Failed to fetch step data. Please ensure Google Fit is installed and permissions are granted.");
    } finally {
      setIsLoadingSteps(false);
    }
  };

  async function handleSignInWithGoogle() {
    console.log("handleSignInWithGoogle function called.");
    console.log("handleSignInWithGoogle: Checking AsyncStorage for user...");
    const user = await AsyncStorage.getItem("@user");

    if (user) {
      console.log("handleSignInWithGoogle: User found in AsyncStorage. Parsing and setting userInfo.");
      try {
        const parsedUser = JSON.parse(user);
        setUserInfo(parsedUser);
        console.log("handleSignInWithGoogle: userInfo set from AsyncStorage:", parsedUser);
    
      } catch (e) {
        console.error("handleSignInWithGoogle: Error parsing user from AsyncStorage:", e);
        await AsyncStorage.removeItem("@user");
        setUserInfo(null);
        Alert.alert("Error", "Stored user data is corrupted. Please sign in again.");
      }
    } else {
      console.log("handleSignInWithGoogle: No user found in AsyncStorage.");
      if (response?.type === "success") {
        console.log("handleSignInWithGoogle: Google auth response type is 'success'.");
        const accessToken = response.authentication?.accessToken;
        if (accessToken) {
          const googleUserInfoResponse = await fetch(
            "https://www.googleapis.com/userinfo/v2/me",
            { headers: { Authorization: `Bearer ${accessToken}` } }
          );
          if (googleUserInfoResponse.ok) {
            const googleUser = await googleUserInfoResponse.json();
            await AsyncStorage.setItem("@user", JSON.stringify(googleUser));
            setUserInfo(googleUser);
            console.log("handleSignInWithGoogle: User info fetched and stored.");
          } else {
            console.error("Failed to fetch Google user info:", await googleUserInfoResponse.text());
          }

          console.log("handleSignInWithGoogle: Calling fetchMonthlyStepData with accessToken.");
          await fetchMonthlyStepData(accessToken);
        } else {
          console.warn("handleSignInWithGoogle: Access token not found in successful response.");
        }
      } else if (response?.type === "error") {
        console.error("handleSignInWithGoogle: Google auth response type is 'error'. Error details:", response.error);
        Alert.alert("Login Failed", `Google authentication error: ${response.error?.message || "Unknown error"}`);
      } else if (response?.type === "cancel") {
        console.log("handleSignInWithGoogle: Google auth response type is 'cancel'. User cancelled login.");
        Alert.alert("Login Cancelled", "You cancelled the Google sign-in process.");
      } else {
        console.log("handleSignInWithGoogle: Google auth response type is not 'success', 'error', or 'cancel'. Current response type:", response?.type);
      }
    }
  }

  React.useEffect(() => {
    console.log("useEffect [response] triggered. Response object:", response);
    handleSignInWithGoogle();
  }, [response]); 

  React.useEffect(() => {
    console.log("useEffect [] (component mount) triggered.");
    handleSignInWithGoogle(); 
  }, []); 

  React.useEffect(() => {
    if (userInfo && !monthlySteps && !isLoadingSteps && response?.type === "success" && response.authentication?.accessToken) {
      console.log("useEffect [userInfo, monthlySteps, isLoadingSteps, response] triggered to fetch steps.");
      fetchMonthlyStepData(response.authentication.accessToken);
    }
  }, [userInfo, monthlySteps, isLoadingSteps, response]); 

  return (
    <View style={styles.container}>
      {userInfo ? (
        <>
          <Text style={styles.welcomeText}>Welcome, {userInfo.name}!</Text>
          <Text style={styles.emailText}>Email: {userInfo.email}</Text>
          {userInfo.picture && (
            <Image source={{ uri: userInfo.picture }} style={styles.profilePicture} />
          )}

          <Text style={styles.sectionTitle}>Monthly Step Data:</Text>
          {isLoadingSteps ? (
            <ActivityIndicator size="large" color="#0000ff" />
          ) : monthlySteps && monthlySteps.length > 0 ? (
            <ScrollView style={styles.stepsList}>
              {monthlySteps.map((item, index) => (
                <Text key={index} style={styles.stepItem}>
                  {item.date}: {item.steps} steps
                </Text>
              ))}
            </ScrollView>
          ) : (
            <Text style={styles.noDataText}>No step data available for this month or permissions not granted.</Text>
          )}

          <Button title="Logout" onPress={async () => {
              console.log("Logout button pressed.");
              console.log("Attempting to remove user from AsyncStorage...");
              await AsyncStorage.removeItem("@user");
              console.log("User removed from AsyncStorage.");
              setUserInfo(null);
              setMonthlySteps(null); 
              console.log("userInfo and monthlySteps states set to null (logged out).");
              Alert.alert("Logged Out", "You have been successfully logged out.");
          }} />
        </>
      ) : (
        <>
          <Text style={styles.signInText}>Please sign in to access your Google Fit data.</Text>
          <Button
            title="Sign in with Google"
            onPress={() => {
              console.log("Sign in with Google button pressed.");
              if (request?.url) {
                console.log("Attempting to open URL for authentication:", request.url);
              } else {
                console.log("Request object or its URL is not ready yet.");
              }

              if (request) {
                console.log("Calling promptAsync()...");
                promptAsync();
              } else {
                console.warn("promptAsync is not ready yet (request is null).");
                Alert.alert("Error", "Login functionality is not ready. Please try again in a moment.");
              }
            }}
            disabled={!request} 
          />
        </>
      )}

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  emailText: {
    fontSize: 16,
    color: '#555',
    marginBottom: 20,
    textAlign: 'center',
  },
  profilePicture: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  signInText: {
    fontSize: 18,
    marginBottom: 20,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  stepsList: {
    maxHeight: 200, 
    width: '100%',
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  stepItem: {
    fontSize: 16,
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    width: '100%',
    textAlign: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 20,
  },
});
