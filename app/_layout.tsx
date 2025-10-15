import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import NetInfo from "@react-native-community/netinfo";
import { Button, ThemeProvider, useTheme } from "@rneui/themed";
import { ToastProvider } from "@volkenomakers/toast";
import * as Font from "expo-font";
import * as Linking from "expo-linking";
import { Slot, router, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import "moment/locale/fr";
import React, { useEffect, useState } from "react";
import { LogBox, Modal, Platform, UIManager, View } from "react-native";
import "react-native-gesture-handler";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import { setLocale } from "yup";
import { fr } from "yup-locales";
import { expo as manifest } from "../app.json";
import { FdbView } from "../components/Utils";
import { DIMENSIONS } from "../constants/constants";
import store, {
  useAppDispatch,
  useAppSelector,
  useMeQuery,
  useSellerQuery,
  useUser,
} from "../redux/root";
import { startPasswordReset } from "../redux/slices/password-reset.slice";
import { setSellers } from "../redux/slices/sellers.slice";
import { StatusType, setStatus } from "../redux/slices/status.slice";
import { onLogout, onSetUserToken } from "../redux/slices/user.slice";
import "../shared/index.css";
import { BoldText, NormalText } from "../shared/Texts";
import theme, { useTc } from "../theme/theme";
import { Auth } from "../types";
import { ApiUrl } from "../utils/api/URL";
import { VersionApi } from "../utils/api/user.api";
import { useScedulesNotifications } from "../utils/rappels";
import { getItem, setItem } from "../utils/userStorage";

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary
} from "expo-router";

setLocale(fr);

LogBox.ignoreLogs(["deprecated-react-native-prop-types"]);

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <GestureHandlerRootView>
      <ThemeProvider theme={theme}>
        <SafeAreaProvider>
          <Provider store={store}>
            <ToastProvider>
              <BottomSheetModalProvider>
                <App />
              </BottomSheetModalProvider>
            </ToastProvider>
          </Provider>
        </SafeAreaProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

// Hook personnalisé pour gérer useUser() avec la logique de reset
function useUserWithReset() {
  const passwordResetState = useAppSelector((s) => s?.passwordReset);
  const user = useUser();
  
  // Retourner null si en mode reset pour éviter les effets de bord
  return passwordResetState?.isResetting ? null : user;
}

function App() {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const pathname = usePathname();

  const statusBarProps = useAppSelector((s) => s["status-bar"]);
  const passwordResetState = useAppSelector((s) => s?.passwordReset);
  const [isLoadingComplete, setLoadingComplete] = React.useState(false);

  // CORRECTION : Utiliser le hook personnalisé qui gère la logique de reset
  const user = useUserWithReset();
  
  // Neutraliser les effets de useUser() si en mode reset
  React.useEffect(() => {
    if (passwordResetState?.isResetting && user) {
      console.log("🔒 Mode reset actif - Neutralisation des effets de useUser()");
      // Forcer la déconnexion pour annuler tout effet de useUser()
      dispatch(onLogout());
    }
  }, [passwordResetState?.isResetting, user, dispatch]);

  const loadResourcesAndDataAsync = React.useCallback(async () => {
    try {
      await Font.loadAsync({
        // Legacy keys (if used somewhere else)
        Bold: require("../assets/fonts/Montserrat-Bold.ttf"),
        SemiBold: require("../assets/fonts/Montserrat-SemiBold.ttf"),
        Regular: require("../assets/fonts/Montserrat-Regular.ttf"),
        Light: require("../assets/fonts/Montserrat-Light.ttf"),
        // Explicit Montserrat family names used across the app/web
        Montserrat: require("../assets/fonts/Montserrat-Regular.ttf"),
        "Montserrat-Light": require("../assets/fonts/Montserrat-Light.ttf"),
        "Montserrat-SemiBold": require("../assets/fonts/Montserrat-SemiBold.ttf"),
        "Montserrat-Bold": require("../assets/fonts/Montserrat-Bold.ttf"),
        Poppins: require("../assets/fonts/Poppins.ttf"),
      });
      const remember = Platform.OS === "web" ? true : await getItem("remember", false);
      const sellers = await getItem("sellers", []);

      // NOUVEAU : Empêcher la restauration d'auth si on est sur /reset-password
      let auth: Auth = {
        user: undefined,
        token: undefined,
      };
      
      if (pathname?.includes('/reset-password')) {
        console.log("🔒 Sur l'écran de reset-password, blocage restauration auth");
        // Forcer la déconnexion et ne pas restaurer l'auth
        store.dispatch(onLogout());
        // Forcer le flag de reset si pas encore activé
        if (!store.getState().passwordReset.isResetting) {
          console.log("🔒 Activation forcée du flag de reset");
          store.dispatch(startPasswordReset({ email: "" }));
        }
        // NE PAS restaurer l'authentification du tout
        auth = { user: undefined, token: undefined };
      } else {
        // Vérifier si on est en mode réinitialisation avant de restaurer l'auth
        const currentPasswordResetState = store.getState().passwordReset;
        
        // NE JAMAIS restaurer l'authentification si l'utilisateur est en train de réinitialiser son mot de passe
        if (!currentPasswordResetState.isResetting) {
          if (remember) {
            auth = await getItem("auth", auth);
          }
          store.dispatch(onSetUserToken(auth));
        } else {
          console.log("🔒 Réinitialisation en cours - Authentification bloquée");
          // Forcer la déconnexion si des données d'authentification existent
          store.dispatch(onLogout());
        }
      }
      
      store.dispatch(setSellers(sellers));
    } catch (e) {
      console.error("Erreur lors du chargement:", e);
    } finally {
      NetInfo.addEventListener(async (state) => {
        const obj: StatusType = Boolean(
          state.isConnected && state.isInternetReachable
        );
        dispatch(setStatus({ status: obj }));
      });
    }
  }, [pathname]);

  React.useEffect(() => {
    (async () => {
      try {
        // Ne pas recharger les ressources si on est sur l'écran de reset-password
        if (!pathname?.includes('/reset-password')) {
          await loadResourcesAndDataAsync();
        } else {
          console.log("🔒 Sur l'écran de reset-password, pas de rechargement des ressources");
          // Juste charger les fonts et les sellers, pas l'auth
          await Font.loadAsync({
            // Legacy keys (if used somewhere else)
            Bold: require("../assets/fonts/Montserrat-Bold.ttf"),
            SemiBold: require("../assets/fonts/Montserrat-SemiBold.ttf"),
            Regular: require("../assets/fonts/Montserrat-Regular.ttf"),
            Light: require("../assets/fonts/Montserrat-Light.ttf"),
            // Explicit Montserrat family names used across the app/web
            Montserrat: require("../assets/fonts/Montserrat-Regular.ttf"),
            "Montserrat-Light": require("../assets/fonts/Montserrat-Light.ttf"),
            "Montserrat-SemiBold": require("../assets/fonts/Montserrat-SemiBold.ttf"),
            "Montserrat-Bold": require("../assets/fonts/Montserrat-Bold.ttf"),
            Poppins: require("../assets/fonts/Poppins.ttf"),
          });
          const sellers = await getItem("sellers", []);
          store.dispatch(setSellers(sellers));
          
          // Forcer le flag de reset si pas encore activé
          if (!store.getState().passwordReset.isResetting) {
            console.log("🔒 Activation forcée du flag de reset depuis le rechargement");
            store.dispatch(startPasswordReset({ email: "" }));
          }
        }
      } catch (ex) {}
      setLoadingComplete(true);
    })();
  }, [loadResourcesAndDataAsync, pathname]);

  // Effet pour surveiller les changements d'état de réinitialisation
  React.useEffect(() => {
    if (passwordResetState.isResetting) {
      console.log("🔒 Démarrage de la réinitialisation - Déconnexion forcée");
      // Forcer la déconnexion immédiatement pour empêcher la reconnexion automatique
      dispatch(onLogout());
      console.log("🔒 Déconnexion forcée pour permettre la réinitialisation");
      
      // Nettoyer le storage d'authentification pour empêcher la restauration
      const clearAuthStorage = async () => {
        try {
          await setItem("auth", { user: undefined, token: undefined });
          await setItem("remember", false);
          console.log("🔒 Storage d'authentification nettoyé");
        } catch (error) {
          console.error("Erreur lors du nettoyage du storage:", error);
        }
      };
      clearAuthStorage();
      
      // NOUVEAU : Forcer la redirection vers reset-password si pas déjà dessus
      // MAIS seulement si on n'est pas déjà sur login ou reset-password
      if (pathname && !pathname.includes('/reset-password') && !pathname.includes('/login')) {
        console.log("🔒 Redirection forcée vers reset-password depuis l'effet de réinitialisation");
        router.replace('/reset-password');
      }
    }
  }, [passwordResetState.isResetting, dispatch, pathname]);

  // NOUVEAU : Effet pour empêcher la navigation automatique pendant la réinitialisation
  // MAIS permettre la navigation manuelle (comme le bouton retour)
  React.useEffect(() => {
    if (passwordResetState.isResetting) {
      console.log("🔒 Navigation bloquée pendant la réinitialisation");
      // Vérifier si on n'est pas sur l'écran de reset et y rediriger si nécessaire
      // MAIS seulement si ce n'est pas une navigation manuelle vers login
      if (pathname && !pathname.includes('/reset-password') && !pathname.includes('/login')) {
        console.log("🔒 Redirection forcée vers l'écran de reset");
        router.replace('/reset-password');
      }
    }
  }, [passwordResetState.isResetting, pathname]);

  useEffect(() => {
    if (isLoadingComplete) {
      SplashScreen.hideAsync();
    }
  }, [isLoadingComplete]);
  
  if (!isLoadingComplete) return null;
  
  // Bloquer toute restauration d'auth et toute requête user si reset actif
  if (passwordResetState.isResetting) {
    console.log("🔒 Mode réinitialisation actif - Rendu sans authentification");
    return (
      <SafeAreaView
        testID="app"
        style={{ flex: 1, backgroundColor: statusBarProps.bg }}
      >
        <FdbView flex bg={theme.colors.background}>
          <Slot
            screenOptions={{
              headerShown: false,
              freezeOnBlur: true,
              gestureEnabled: false,
            }}
          />
        </FdbView>
        <StatusBar
          style={statusBarProps.style}
          backgroundColor={statusBarProps.bg}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      testID="app"
      style={{ flex: 1, backgroundColor: statusBarProps.bg }}
    >
      <Shuddle />
      {!__DEV__ && <CheckAppVersion />}
      {/* CORRECTION : N'afficher FetchUser et FetchSeller QUE si on n'est PAS en mode reset */}
      {!passwordResetState.isResetting && (
        <>
          <FetchUser />
          <FetchSeller />
        </>
      )}

      <FdbView flex bg={theme.colors.background}>
        <Slot
          screenOptions={{
            headerShown: false,
            freezeOnBlur: true,
            gestureEnabled: false,
          }}
        />
      </FdbView>
      <StatusBar
        style={statusBarProps.style}
        backgroundColor={statusBarProps.bg}
      />
    </SafeAreaView>
  );
}

function Shuddle() {
  useScedulesNotifications();
  return null;
}

const FetchUser = () => {
  useMeQuery();
  return null;
};

const FetchSeller = () => {
  useSellerQuery();
  return null;
};

const getVersionNumber = (version: string) => {
  const [major, minor, patch] = version.split(".").map(Number);
  return major * 100 + minor * 10 + patch;
};

function CheckAppVersion() {
  const colors = useTc();
  const [show, setShow] = useState(false);
  const { data } = VersionApi.useVersionQuery();
  useEffect(() => {
    if (data) {
      const version = Platform.select({
        android: data.android_version,
        ios: data.ios_version,
        web: "",
      });

      if (
        version &&
        getVersionNumber(manifest.version) < getVersionNumber(version)
      ) {
        setShow(true);
      }
    }
  }, [data]);
  if (!show) return null;

  return (
    <Modal
      visible={show}
      transparent
      animationType="slide"
      onRequestClose={() => null}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,.6)",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <FdbView
          style={{
            backgroundColor: "#FFF",
            borderRadius: 15,
            width: DIMENSIONS.width * 0.9,
          }}
          py={20}
        >
          <BoldText
            fz={24}
            mt={25}
            mb={20}
            style={{
              textAlign: "center",
              color: colors.primary,
            }}
          >
            Nouvelle Verison
          </BoldText>
          <NormalText fz={18} ta="center">
            Une nouvelle version de <BoldText>{manifest.name}</BoldText> est
            disponible sur {Platform.OS === "ios" ? "App Store" : "Play Store"}
          </NormalText>
          <FdbView mt={25} px={40}>
            <Button
              onPress={() => {
                const url = Platform.select({
                  android: `https://play.google.com/store/apps/details?id=com.easymarketpro.dev`,
                  ios: `https://apps.apple.com/sn/app/easy-market-pro/id6472059740?l=fr-FR`,
                }) as string;
                Linking.openURL(url);
              }}
              titleStyle={{ textTransform: "uppercase" }}
              title={"Mettre à jour"}
            />
          </FdbView>
        </FdbView>
      </View>
    </Modal>
  );
}