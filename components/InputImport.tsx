// import { useTheme } from "@react-navigation/native";
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
// import { MediaTypeOptions } from 'expo-image-picker';
import * as IntentLauncher from 'expo-intent-launcher';
// import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { Alert, Image, Modal, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { TouchableComponent } from '../shared/Input';
// import { ChoiceModal } from '../shared/Modals';
import MyIcon from '../shared/MyIcon';
import { NormalText } from '../shared/Texts';
import { launchCameraAsync, launchImageLibraryAsync } from '../shared/image-picker/utils';
import { ApiUrl } from '../utils/api/URL';

interface InputImportProps {
  label: string;
  onChange: (file: any) => void;
  value?: string | { uri: string; type: string; name: string } | null;
  error?: string;
}

const InputImport = ({ label, onChange, value, error }: InputImportProps) => {
  const [showPreview, setShowPreview] = useState(false);
  const [fileName, setFileName] = useState('');
  const [showChoiceModal, setShowChoiceModal] = React.useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  // const { colors } = useTheme();

  const getFileUri = (): string | undefined => {
    if (!value) return undefined;
    if (typeof value === 'string') return value;
    return value.uri;
  };

  const getFileName = (val: typeof value): string => {
    if (!val) return '';
    if (typeof val === 'string') {
      // Decode URI encoded filename
      const decodedUri = decodeURIComponent(val);
      return decodedUri.split('/').pop() || 'Fichier importé';
    }
    return val.name || 'Fichier importé';
  };

  React.useEffect(() => {
    setFileName(getFileName(value));
  }, [value]);

  const handleImport = async () => {
    setShowChoiceModal(true);
  };

  // Nouvelle méthode utilisant la même approche que UniqueSizeImagePicker
  const handleImageSelect = async () => {
    if (isSelecting) return;
    setIsSelecting(true);
    
    try {
      const result = await launchImageLibraryAsync({
        allowsMultipleSelection: false,
        allowsEditing: Platform.OS !== "web",
        quality: 1,
        base64: Platform.OS === "web",
        mediaTypes: ImagePicker.MediaTypeOptions.Images
      });
      
      if (!result?.canceled && result?.assets) {
        const asset = result.assets[0];
        const file = {
          uri: asset.uri,
          type: 'image/jpeg',
          name: `image_${Date.now()}.jpg`
        };
        onChange(file);
      }
    } catch (err) {
      console.error("Erreur lors de la sélection de l'image:", err);
      Alert.alert("Erreur", "Impossible de sélectionner l'image");
    } finally {
      setIsSelecting(false);
      setShowChoiceModal(false);
    }
  };

  const handleCameraSelect = async () => {
    if (isSelecting) return;
    setIsSelecting(true);
    
    try {
      const result = await launchCameraAsync();
      
      if (result && !result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const fileName = asset.fileName || `camera_${Date.now()}.${asset.uri.split('.').pop() || 'jpg'}`;
        
        const file = {
          uri: asset.uri,
          type: asset.mimeType || 'image/jpeg',
          name: fileName
        };
        onChange(file);
      }
    } catch (err) {
      console.error("Erreur lors de la prise de photo:", err);
      Alert.alert("Erreur", "Impossible de prendre une photo");
    } finally {
      setIsSelecting(false);
      setShowChoiceModal(false);
    }
  };

  const handlePdfSelect = async () => {
    if (isSelecting) return;
    setIsSelecting(true);

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf', // Type spécifique pour PDF
        copyToCacheDirectory: true,
        multiple: false
      });
      
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const isPdf = asset.mimeType === 'application/pdf' || 
                    asset.name?.toLowerCase().endsWith('.pdf');
        
        if (!isPdf) {
          Alert.alert("Format invalide", "Veuillez sélectionner un fichier PDF");
          return;
        }

        const file = {
          uri: asset.uri,
          type: 'application/pdf',
          name: asset.name || `document_${Date.now()}.pdf`
        };
        onChange(file);
      }
    } catch (err: any) {
      if (err.code !== 'ERR_CANCELED') {
        console.error("Erreur lors de la sélection du PDF:", err);
        Alert.alert("Erreur", "Impossible de sélectionner le PDF");
      }
    } finally {
      setIsSelecting(false);
      setShowChoiceModal(false);
    }
  };

  const handleRemoveFile = () => {
    onChange(null);
    setFileName('');
  };

  const handlePreview = async () => {
    if (value) {
      try {
        let fileUrl: string;
        if (typeof value === 'object' && 'uri' in value) {
          const localUri = value.uri;
          if (localUri.startsWith('file://')) {
            // Utiliser FileSystem pour ouvrir le fichier local
            await FileSystem.getContentUriAsync(localUri)
              .then(cUri => {
                return IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
                  data: cUri,
                  flags: 1,
                  type: value.type || 'application/octet-stream'
                });
              });
            return;
          } else {
            fileUrl = localUri;
          }
        } else if (typeof value === 'string') {
          // Pour les fichiers sur le serveur
          fileUrl = value.startsWith('http') ? value : `${ApiUrl}${value}`;
        } else {
          throw new Error('Format de fichier invalide');
        }

        await WebBrowser.openBrowserAsync(fileUrl);
      } catch (error) {
        console.error('Erreur lors de l\'ouverture du fichier:', error);
        Alert.alert('Erreur', 'Impossible d\'ouvrir le fichier');
      }
    }
  };

  const renderPreviewContent = () => {
    const fileUri = getFileUri();
    if (!fileUri || !value) return null;

    const isPdf = typeof value === 'object' && 
                (value.type === 'application/pdf' || 
                  value.name?.toLowerCase().endsWith('.pdf'));

    if (isPdf) {
      return (
        <View style={styles.pdfPreview}>
          <MyIcon 
            name="picture-as-pdf"
            type="material"
            size={50}
            color="#D80027"
          />
          <NormalText style={{ marginTop: 10, color: '#666' }}>
            {value.name || 'Document PDF'}
          </NormalText>
          <TouchableOpacity 
            style={styles.openButton}
            onPress={() => handlePreview()}
          >
            <NormalText style={styles.openButtonText}>
              {Platform.OS === 'ios' ? 'Partager le PDF' : 'Ouvrir avec une autre application'}
            </NormalText>
          </TouchableOpacity>
        </View>
      );
    }

    // Pour les images
    return (
      <Image 
        source={{ uri: fileUri }}
        style={styles.previewImage}
        resizeMode="contain"
      />
    );
  };

  // Nouveau composant pour afficher les options d'import en utilisant le même style que UniqueSizeImagePicker
  const renderImportOptions = () => {
    return (
      <View style={styles.importOptionsContainer}>
        <TouchableComponent onPress={handleImageSelect}>
          <View style={styles.importOptionItem}>
            <Image
              source={require('../assets/icons/image.png')}
              style={styles.importOptionIcon}
              resizeMode="contain"
            />
            <NormalText style={styles.importOptionText}>Galerie</NormalText>
          </View>
        </TouchableComponent>
        
        {Platform.OS !== 'web' && (
          <>
            <View style={styles.divider} />
            <TouchableComponent onPress={handleCameraSelect}>
              <View style={styles.importOptionItem}>
                <Image
                  source={require('../assets/icons/camera.png')}
                  style={styles.importOptionIcon}
                  resizeMode="contain"
                />
                <NormalText style={styles.importOptionText}>Camera</NormalText>
              </View>
            </TouchableComponent>
          </>
        )}
        
        <View style={styles.divider} />
        <TouchableComponent onPress={handlePdfSelect}>
          <View style={styles.importOptionItem}>
            <MyIcon
              name="picture-as-pdf"
              type="material"
              size={24}
              color="#D80027"
            />
            <NormalText style={styles.importOptionText}>PDF</NormalText>
          </View>
        </TouchableComponent>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <NormalText style={styles.label}>{label}</NormalText>
      <TouchableOpacity onPress={handleImport} style={styles.importContainer}>
        <View style={styles.contentContainer}>
          <Image 
            source={require('../assets/icons/importer.png')}
            style={styles.importIcon}
            resizeMode="contain"
          />
          <NormalText style={styles.importText}>
            {value ? 'Fichier importé' : 'Importer fichier'}
          </NormalText>
        </View>
      </TouchableOpacity>
      
      {value && (
        <View style={styles.filePreviewCard}>
          <View style={styles.fileInfoContainer}>
            <Image 
              source={require('../assets/icons/file.png')}
              style={styles.fileIcon}
              resizeMode="contain"
            />
            <NormalText style={styles.fileName} numberOfLines={1}>
              {fileName}
            </NormalText>
          </View>
          <View style={styles.fileActionsContainer}>
            <TouchableOpacity onPress={handlePreview} style={styles.actionButton}>
              <Image 
                source={require('../assets/icons/see.png')}
                style={styles.actionIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleRemoveFile} style={styles.actionButton}>
              <MyIcon
                name="close"
                type="material"
                size={24}
                color="#D80027"
              />
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      {/* Remplacer ChoiceModal par le nouveau système de sélection */}
      <Modal 
        visible={showChoiceModal} 
        transparent 
        animationType="fade"
        onRequestClose={() => setShowChoiceModal(false)}
      >
        <View style={styles.choiceModalContainer}>
          <View style={styles.choiceModalContent}>
            <View style={styles.choiceModalHeader}>
              <NormalText style={styles.choiceModalTitle}>
                Sélectionner un fichier
              </NormalText>
              <TouchableOpacity 
                style={styles.choiceModalCloseButton}
                onPress={() => setShowChoiceModal(false)}
              >
                <MyIcon
                  name="close"
                  type="material"
                  size={24}
                  color="#333"
                />
              </TouchableOpacity>
            </View>
            {renderImportOptions()}
          </View>
        </View>
      </Modal>

      <Modal 
        visible={showPreview} 
        transparent 
        animationType="fade"
        onRequestClose={() => setShowPreview(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowPreview(false)}
            >
              <MyIcon
                name="close"
                type="material"
                size={24}
                color="white"
              />
            </TouchableOpacity>
            {renderPreviewContent()}
          </View>
        </View>
      </Modal>

      {error && <NormalText style={styles.error}>{error}</NormalText>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  label: {
    marginBottom: 5,
    fontSize: 14,
    color: '#333',
  },
  importContainer: {
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 7,
    padding: 12,
    backgroundColor: 'white',
    // elevation: 2,
    height: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  contentContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  importIcon: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  importText: {
    color: '#333',
    fontSize: 14,
  },
  error: {
    color: 'red',
    marginTop: 5,
  },
  filePreviewCard: {
    marginTop: 10,
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  fileInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  fileIcon: {
    width: 18,
    height: 18,
  },
  fileName: {
    flex: 1,
    color: '#333',
    fontSize: 14,
    marginLeft: 10,
  },
  fileActionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 5,
    marginLeft: 10,
  },
  actionIcon: {
    width: 18,
    height: 18,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    height: '80%',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: -40,
    right: 0,
    zIndex: 1,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  pdfPreview: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
  },
  openButton: {
    marginTop: 20,
    padding: 10,
    backgroundColor: '#012163',
    borderRadius: 5,
  },
  openButtonText: {
    color: 'white',
    textAlign: 'center',
  },
  
  // Styles pour le nouveau modal d'importation
  choiceModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  choiceModalContent: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    // elevation: 5,
  },
  choiceModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  choiceModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  choiceModalCloseButton: {
    padding: 5,
  },
  importOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 10,
  },
  importOptionItem: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  importOptionIcon: {
    width: 40,
    height: 40,
    marginBottom: 8,
  },
  importOptionText: {
    fontSize: 14,
    color: '#333',
    marginTop: 5,
  },
  divider: {
    width: 1,
    height: '80%',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
});

export default InputImport;