import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FdbView } from '../components/Utils';
import ModalContainer from './ModalContainer';
import ResponsiveModal from './ResponsiveModal';
import { BoldText, NormalText } from './Texts';

// Exemple d'utilisation des différents types de modals
export const ModalExamples: React.FC = () => {
  const [showSmallModal, setShowSmallModal] = useState(false);
  const [showMediumModal, setShowMediumModal] = useState(false);
  const [showLargeModal, setShowLargeModal] = useState(false);
  const [showFullscreenModal, setShowFullscreenModal] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);

  return (
    <FdbView style={styles.container}>
      <BoldText style={styles.title}>Exemples de Modals Responsives</BoldText>
      
      <FdbView style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.smallButton]} 
          onPress={() => setShowSmallModal(true)}
        >
          <Text style={styles.buttonText}>Modal Small</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.mediumButton]} 
          onPress={() => setShowMediumModal(true)}
        >
          <Text style={styles.buttonText}>Modal Medium</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.largeButton]} 
          onPress={() => setShowLargeModal(true)}
        >
          <Text style={styles.buttonText}>Modal Large</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.fullscreenButton]} 
          onPress={() => setShowFullscreenModal(true)}
        >
          <Text style={styles.buttonText}>Modal Fullscreen</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.customButton]} 
          onPress={() => setShowCustomModal(true)}
        >
          <Text style={styles.buttonText}>Modal Custom</Text>
        </TouchableOpacity>
      </FdbView>

      {/* Modal Small */}
      <ResponsiveModal
        visible={showSmallModal}
        onRequestClose={() => setShowSmallModal(false)}
        size="small"
      >
        <FdbView style={styles.modalContent}>
          <BoldText style={styles.modalTitle}>Modal Small</BoldText>
          <NormalText style={styles.modalText}>
            Ce modal utilise la taille "small" et s'adapte automatiquement à l'écran.
          </NormalText>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setShowSmallModal(false)}
          >
            <Text style={styles.closeButtonText}>Fermer</Text>
          </TouchableOpacity>
        </FdbView>
      </ResponsiveModal>

      {/* Modal Medium */}
      <ResponsiveModal
        visible={showMediumModal}
        onRequestClose={() => setShowMediumModal(false)}
        size="medium"
      >
        <FdbView style={styles.modalContent}>
          <BoldText style={styles.modalTitle}>Modal Medium</BoldText>
          <NormalText style={styles.modalText}>
            Ce modal utilise la taille "medium" - la taille par défaut.
          </NormalText>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setShowMediumModal(false)}
          >
            <Text style={styles.closeButtonText}>Fermer</Text>
          </TouchableOpacity>
        </FdbView>
      </ResponsiveModal>

      {/* Modal Large */}
      <ResponsiveModal
        visible={showLargeModal}
        onRequestClose={() => setShowLargeModal(false)}
        size="large"
      >
        <FdbView style={styles.modalContent}>
          <BoldText style={styles.modalTitle}>Modal Large</BoldText>
          <NormalText style={styles.modalText}>
            Ce modal utilise la taille "large" pour les formulaires complexes.
          </NormalText>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setShowLargeModal(false)}
          >
            <Text style={styles.closeButtonText}>Fermer</Text>
          </TouchableOpacity>
        </FdbView>
      </ResponsiveModal>

      {/* Modal Fullscreen */}
      <ResponsiveModal
        visible={showFullscreenModal}
        onRequestClose={() => setShowFullscreenModal(false)}
        size="fullscreen"
      >
        <FdbView style={styles.modalContent}>
          <BoldText style={styles.modalTitle}>Modal Fullscreen</BoldText>
          <NormalText style={styles.modalText}>
            Ce modal utilise la taille "fullscreen" pour un maximum d'espace.
          </NormalText>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setShowFullscreenModal(false)}
          >
            <Text style={styles.closeButtonText}>Fermer</Text>
          </TouchableOpacity>
        </FdbView>
      </ResponsiveModal>

      {/* Modal Custom */}
      <ModalContainer
        visible={showCustomModal}
        onRequestClose={() => setShowCustomModal(false)}
        width="85%"
        height="70%"
        maxHeight="80%"
        minHeight="50%"
        style={styles.customModalStyle}
      >
        <FdbView style={styles.modalContent}>
          <BoldText style={styles.modalTitle}>Modal Custom</BoldText>
          <NormalText style={styles.modalText}>
            Ce modal utilise des dimensions personnalisées avec ModalContainer.
          </NormalText>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setShowCustomModal(false)}
          >
            <Text style={styles.closeButtonText}>Fermer</Text>
          </TouchableOpacity>
        </FdbView>
      </ModalContainer>
    </FdbView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    marginBottom: 30,
    textAlign: 'center',
    color: '#333',
  },
  buttonContainer: {
    gap: 15,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  smallButton: {
    backgroundColor: '#e3f2fd',
  },
  mediumButton: {
    backgroundColor: '#f3e5f5',
  },
  largeButton: {
    backgroundColor: '#e8f5e8',
  },
  fullscreenButton: {
    backgroundColor: '#fff3e0',
  },
  customButton: {
    backgroundColor: '#fce4ec',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  modalContent: {
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    marginBottom: 15,
    color: '#333',
  },
  modalText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
    lineHeight: 24,
  },
  closeButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  customModalStyle: {
    borderWidth: 2,
    borderColor: '#007bff',
  },
});

export default ModalExamples;
