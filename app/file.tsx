import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import WebView from "react-native-webview";
import StackScreen from "../components/StackScreen";
import { FdbView } from "../components/Utils";
import { DIMENSIONS } from "../constants/constants";
import Loader from "../shared/Loader";
import MyIcon from "../shared/MyIcon";
import { NormalText } from "../shared/Texts";
import { AppColors, useThemeColors } from "../theme/theme";
import { ApiUrl } from "../utils/api/URL";
import { useDownloadFileFromUrl } from "../utils/download";

export default function File() {
  const colors = useThemeColors();
  const { uri } = useLocalSearchParams<{ uri: string }>();
  const { loading, onDonwload } = useDownloadFileFromUrl();

  const isImg = isImage(uri);
  const fullUrl = uri?.startsWith('http') ? uri : ApiUrl + uri;
  
  console.log("🔍 [File] URI reçue:", uri);
  console.log("🔍 [File] URL complète:", fullUrl);
  console.log("🔍 [File] Est une image:", isImg);

  const handleBackToOrders = () => {
    router.navigate("/(tabs)/(orders)");
  };

  return (
    <FdbView flex bg={colors.background}>
      <Loader visible={loading} title="Traitement en cours..." />

      {/* Bouton de retour personnalisé */}
      <View style={styles.backButtonContainer}>
        <TouchableOpacity
          onPress={handleBackToOrders}
          style={{ ...styles.backButton, backgroundColor: colors.primary }}
        >
          <MyIcon name="arrow-left" color="#FFF" type="feather" size={24} />
        </TouchableOpacity>
      </View>

      <StackScreen title="Facture" />
      {!isImg && <FileRender url={fullUrl} />}
      {isImg && (
        <Image
          source={{ uri: fullUrl }}
          resizeMode="contain"
          style={{ width: "100%", flex: 1 }}
        />
      )}
      <View
        style={{
          position: "absolute",
          bottom: 15,
          right: 15,
        }}
      >
        <TouchableOpacity
          onPress={() => {
            console.log("🔍 [File] Bouton Envoyer pressé, URL:", fullUrl);
            onDonwload(fullUrl);
          }}
          style={{
            width: 60,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.primary,
            height: 60,
            borderRadius: 60,
          }}
        >
          {/* <MyIcon name="file-download" color="#FFF" type="material" /> */}
          <MyIcon name="send" color="#FFF" type="material" />
        </TouchableOpacity>
      </View>
    </FdbView>
  );
}

function FileRender({ url, ...rest }: { url: string }) {
  if (Platform.OS === "web") {
    return (
      <iframe
        src={url}
        height={DIMENSIONS.height - 80}
        width={DIMENSIONS.width}
        title="Document Viewer"
      />
    );
  }
  const [reloaded, setReloaded] = React.useState(0);
  const uri = `http://docs.google.com/gview?embedded=true&url=${encodeURIComponent(
    url
  )}`;
  const ref = React.useRef<WebView>(null);

  return (
    <WebView
      ref={ref}
      source={{ uri }}
      originWhitelist={["*"]}
      {...rest}
      style={{ flex: 1, marginTop: 1, width: "100%", height: "100%" }}
      renderError={() => (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <NormalText>Error when loading document</NormalText>
        </View>
      )}
      onNavigationStateChange={(state) => {
        if (
          !state.loading &&
          (state.title === uri || state.title === "") &&
          reloaded < 5
        ) {
          if (ref.current) {
            ref.current.reload();
            setReloaded(reloaded + 1);
          }
        }
      }}
      javaScriptEnabled
      renderLoading={() => (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            ...StyleSheet.absoluteFillObject,
          }}
        >
          <ActivityIndicator color={AppColors.primary} size="small" />
        </View>
      )}
      allowsFullscreenVideo
      scrollEnabled
      dataDetectorTypes={Platform.OS === "ios" ? "all" : ["all"]}
      allowUniversalAccessFromFileURLs
      startInLoadingState
      allowFileAccess
      decelerationRate={Platform.OS === "ios" ? "normal" : 0.998}
      automaticallyAdjustContentInsets={false}
    />
  );
}

export function isImage(uri: string) {
  const parts = uri?.split(".") ?? [];
  const ext = parts[parts.length - 1];
  return ["png", "jpeg", "jpg", "gif"].includes(ext?.toLowerCase());
}

const styles = StyleSheet.create({
  backButtonContainer: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 40, // Adjust based on status bar height
    left: 15,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
