import * as DocumentPicker from 'expo-document-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import {
  ImagePickerOptions,
  ImagePickerSuccessResult,
} from "expo-image-picker/build/ImagePicker.types";
import * as React from "react";
import { Alert, Platform, Text, TextStyle, View } from "react-native";

import { Modal, TouchableWithoutFeedback } from "react-native";
import MyIcon from "../MyIcon";
import {
  launchCameraAsync,
  launchImageLibraryAsync,
  MobileVideoFormatModal,
  setMobileVideoModalCallback,
  setWebFormatModalCallback,
  WebFormatModal
} from "./utils";

export { launchCameraAsync, launchImageLibraryAsync } from "./utils";

type ImagePickerModalOptions = {
  backgroundColor?: string;
  useCameraText?: string;
  joinImageText?: string;
  useCameraIcon?: React.ReactElement;
  joinImageIcon?: React.ReactElement;
  textStyle?: TextStyle;
  imagePickerOptions?: ImagePickerOptions;
  unGrantedCameraPermissionMessage?: string;
  unGrantedMediaPermissionMessage?: string;
};
export const useImagePickerModal = (
  cb: (result: ImagePickerSuccessResult) => void,
  options: ImagePickerModalOptions = {}
) => {
  const [show, setShow] = React.useState(false);
  const [showWebFormatModal, setShowWebFormatModalState] = React.useState(false);
  const [showMobileVideoModal, setShowMobileVideoModalState] = React.useState(false);
  
  // Configurer les callbacks pour les modaux au montage du composant
  React.useEffect(() => {
    setWebFormatModalCallback(setShowWebFormatModalState);
    setMobileVideoModalCallback(setShowMobileVideoModalState);
    
    return () => {
      setWebFormatModalCallback(() => {});
      setMobileVideoModalCallback(() => {});
    };
  }, []);
  
  // Fonction pour sélectionner des fichiers (y compris HEIC)
  const onPickFile = async () => {
    setShow(false);
    try {
      console.log('📁 Ouverture du sélecteur de fichiers (tous formats supportés)...');
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'image/*', 
          'image/heic', 
          'image/heif',
          'image/tiff',
          'image/x-tiff',
          'image/bmp',
          'image/x-windows-bmp',
          'image/gif',
          'image/x-canon-cr2', // RAW Canon
          'image/x-nikon-nef',  // RAW Nikon
          'image/x-sony-arw',   // RAW Sony
          'image/x-adobe-dng',  // RAW Adobe
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        console.log('❌ Sélection de fichier annulée');
        return;
      }

      const file = result.assets[0];
      console.log('📄 Fichier sélectionné:', file.name, file.mimeType);

      // Vérifier si le format nécessite une conversion en JPEG
      const fileName = file.name?.toLowerCase() || '';
      const needsConversion = 
        fileName.includes('.heic') || 
        fileName.includes('.heif') ||
        fileName.includes('.tiff') ||
        fileName.includes('.tif') ||
        fileName.includes('.bmp') ||
        fileName.includes('.raw') ||
        fileName.includes('.cr2') ||
        fileName.includes('.nef') ||
        fileName.includes('.arw') ||
        fileName.includes('.dng') ||
        file.mimeType === 'image/heic' ||
        file.mimeType === 'image/heif' ||
        file.mimeType === 'image/tiff' ||
        file.mimeType === 'image/x-tiff' ||
        file.mimeType === 'image/bmp' ||
        file.mimeType === 'image/x-windows-bmp' ||
        file.mimeType?.includes('raw');

      let finalUri = file.uri;
      if (needsConversion || Platform.OS === 'android') {
        console.log('🔄 Conversion de l\'image en JPEG...');
        try {
          const manipResult = await ImageManipulator.manipulateAsync(
            file.uri,
            [],
            {
              compress: 0.9,
              format: ImageManipulator.SaveFormat.JPEG,
            }
          );
          finalUri = manipResult.uri;
          console.log('✅ Image convertie avec succès');
        } catch (error) {
          console.error('❌ Erreur conversion:', error);
          Alert.alert('Erreur', 'Impossible de convertir l\'image');
          return;
        }
      }

      // Créer un objet compatible ImagePickerResult
      const imageResult: ImagePickerSuccessResult = {
        canceled: false,
        assets: [{
          uri: finalUri,
          width: 0,
          height: 0,
          fileName: file.name?.replace(/\.(heic|heif|tiff|tif|bmp|raw|cr2|nef|arw|dng)$/i, '.jpg') || 'image.jpg',
          fileSize: file.size,
          type: 'image',
          assetId: null,
          duration: null,
          exif: null,
          base64: null,
          mimeType: 'image/jpeg',
        }]
      };

      cb(imageResult);
    } catch (error) {
      console.error('❌ Erreur lors de la sélection du fichier:', error);
      Alert.alert('Erreur', 'Impossible de sélectionner le fichier');
    }
  };
  
  const onPick = (source: 'camera' | 'gallery' | 'file') => {
    setShow(false);
    setTimeout(() => {
      if (source === 'camera') {
        launchCameraAsync(
          options.imagePickerOptions,
          options.unGrantedCameraPermissionMessage
        ).then((res) => {
          if (res) cb(res);
        });
      } else if (source === 'gallery') {
        launchImageLibraryAsync(
          options.imagePickerOptions,
          options.unGrantedMediaPermissionMessage
        ).then((res) => {
          if (res) cb(res);
        });
      } else if (source === 'file') {
        onPickFile();
      }
    }, 400);
  };

  const renderModal = React.useCallback(() => {
    return (
      <>
        <PickModal
          visible={show}
          options={options}
          onHide={() => setShow(false)}
          onPick={onPick}
        />
        {/* Modal pour les formats non supportés sur Web (HEIC, etc.) */}
        <WebFormatModal
          visible={showWebFormatModal}
          onClose={() => setShowWebFormatModalState(false)}
        />
        {/* Modal pour les vidéos non supportées sur Mobile */}
        <MobileVideoFormatModal
          visible={showMobileVideoModal}
          onClose={() => setShowMobileVideoModalState(false)}
        />
      </>
    );
  }, [show, showWebFormatModal, showMobileVideoModal]);
  const showModal = React.useCallback((flag: boolean) => {
    if (Platform.OS === "web") {
      onPick('gallery');
    } else {
      setShow(flag);
    }
  }, []);
  return [showModal, renderModal] as [(flag: boolean) => void, () => any];
};
type ModalProps = {
  visible: boolean;
  onHide: () => void;
  onPick: (source: 'camera' | 'gallery' | 'file') => any;
  options: ImagePickerModalOptions;
};
const PickModal = ({ visible, onHide, onPick, options }: ModalProps) => {
  return (
    <Modal visible={visible} transparent={true} onRequestClose={onHide}>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "rgba(0, 0, 0, 0.5)",
        }}
      >
        <View
          style={{
            backgroundColor: "#FFFFFF",
            width: "80%",
            borderRadius: 15,
            padding: 20,
            alignItems: "center",
          }}
        >
          {/* En-tête du modal */}
          <View style={{ 
            width: "100%", 
            flexDirection: "row", 
            justifyContent: "space-between", 
            alignItems: "center",
            marginBottom: 20 
          }}>
            <Text style={{ 
              fontSize: 18, 
              fontWeight: "bold", 
              color: "#000",
              flex: 1,
              textAlign: "center"
            }}>
              Sélectionner une image
            </Text>
            <TouchableWithoutFeedback onPress={() => onHide()}>
              <MyIcon size={24} name="close" color={"#666"} />
            </TouchableWithoutFeedback>
          </View>

          {/* Options de sélection */}
          <View
            style={{
              width: "100%",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-around",
            }}
          >
            {/* Option Galerie */}
            <View
              style={{ 
                marginHorizontal: 5, 
                flex: 1, 
                alignItems: "center" 
              }}
            >
              <TouchableWithoutFeedback onPress={() => onPick('gallery')}>
                <View style={{
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: "#F0F0F0",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 10
                }}>
                  <MyIcon size={30} name="image" type="feather" color="#666" />
                </View>
              </TouchableWithoutFeedback>
              <Text
                style={{
                  fontSize: 12,
                  color: "#000",
                  textAlign: "center",
                  fontWeight: "500"
                }}
              >
                Galerie
              </Text>
            </View>

            {/* Option Camera */}
            <View
              style={{ 
                marginHorizontal: 5, 
                flex: 1, 
                alignItems: "center" 
              }}
            >
              <TouchableWithoutFeedback onPress={() => onPick('camera')}>
                <View style={{
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: "#F0F0F0",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 10
                }}>
                  <MyIcon size={30} name="camera" type="feather" color="#666" />
                </View>
              </TouchableWithoutFeedback>
              <Text
                style={{
                  fontSize: 12,
                  color: "#000",
                  textAlign: "center",
                  fontWeight: "500"
                }}
              >
                Camera
              </Text>
            </View>

            {/* Option Fichiers (HEIC) - Seulement sur Android */}
            {Platform.OS === "android" && (
              <View
                style={{ 
                  marginHorizontal: 5, 
                  flex: 1, 
                  alignItems: "center" 
                }}
              >
                <TouchableWithoutFeedback onPress={() => onPick('file')}>
                  <View style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    backgroundColor: "#F0F0F0",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 10
                  }}>
                    <MyIcon size={30} name="folder" type="feather" color="#666" />
                  </View>
                </TouchableWithoutFeedback>
                <Text
                  style={{
                    fontSize: 12,
                    color: "#000",
                    textAlign: "center",
                    fontWeight: "500"
                  }}
                >
                  Fichiers
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};
