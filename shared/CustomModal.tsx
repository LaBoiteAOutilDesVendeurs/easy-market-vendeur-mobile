import { Button } from "@rneui/themed";
import React, { useEffect } from "react";
import {
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MyIcon from "./MyIcon";
import { BoldText, NormalText } from "./Texts";
// import { red } from "react-native-reanimated/lib/typescript/Colors";

// const { width, height } = Dimensions.get("window");

interface CustomModalProps {
  visible: boolean;
  onHide: () => void;
  type:
    | "Félicitation🎉"
    | "error"
    | "warning"
    | "info"
    | "confirmation"
    | "quit";
  title?: string;
  message: string;
  showCloseButton?: boolean;
  autoHide?: boolean;
  autoHideDelay?: number;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  onAutoHide?: () => void;
}

export function CustomModal({
  visible,
  onHide,
  type = "Félicitation🎉",
  title,
  message,
  showCloseButton = true,
  autoHide = false,
  autoHideDelay = 2000,
  onConfirm,
  onCancel,
  confirmText = "Confirmer",
  cancelText = "Annuler",
  onAutoHide,
}: CustomModalProps) {
  // Configuration selon le type
  const getConfig = () => {
    switch (type) {
      case "Félicitation🎉":
        return {
          backgroundColor: "#ffffff",
          borderColor: "#ffffff",
          textColor: "#333",
          title: title || "Félicitation🎉",
        };
      case "error":
        return {
          backgroundColor: "#ffffff",
          borderColor: "#ffffff",
          textColor: "#333",
          title: title || "Attention!",
        };
      case "warning":
        return {
          backgroundColor: "#ffffff",
          borderColor: "#ffffff",
          textColor: "#333",
          title: title || "Attention!",
        };
      case "info":
        return {
          backgroundColor: "#ffffff",
          borderColor: "#ffffff",
          textColor: "#333",
          title: title || "Information",
        };
      case "confirmation":
        return {
          backgroundColor: "#ffffff",
          borderColor: "#ffffff",
          textColor: "#333",
          title: title || "Confirmation",
        };
      case "quit":
        return {
          backgroundColor: "#ffffff",
          borderColor: "#ffffff",
          textColor: "#333",
          title: title || "Attention!",
        };
      default:
        return {
          backgroundColor: "#ffffff",
          borderColor: "#ffffff",
          textColor: "#333",
          title: title || "Félicitation🎉",
        };
    }
  };

  const config = getConfig();

  // Auto-hide si activé
  useEffect(() => {
    if (visible && autoHide) {
      const timer = setTimeout(() => {
        onHide();
        // Appeler le callback onAutoHide si fourni
        if (onAutoHide) {
          onAutoHide();
        }
      }, autoHideDelay);
      return () => clearTimeout(timer);
    }
  }, [visible, autoHide, autoHideDelay, onHide, onAutoHide]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onHide}
      statusBarTranslucent={false}
    >
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.modalContent,
            {
              backgroundColor: config.backgroundColor,
              borderColor: config.borderColor,
            },
          ]}
        >
          {/* Close Button */}
          {showCloseButton && (
            <TouchableOpacity
              onPress={onHide}
              style={styles.closeIconContainer}
            >
              <MyIcon name="close" type="material" size={20} color="#666" />
            </TouchableOpacity>
          )}

          {/* Title */}
          <BoldText mb={15} ta="center" fz={28} style={{ color: "#333333" }}>
            {config.title}
          </BoldText>

          {/* Message */}
          {message && (
            <NormalText
              fz={18}
              ta="center"
              my={7.5}
              style={{ color: config.textColor, lineHeight: 24 }}
            >
              {message}
            </NormalText>
          )}

          {/* Buttons */}
          {(type === "confirmation" || type === "quit") && (
            <View style={styles.buttonContainer}>
              <View style={styles.confirmationButtons}>
                <TouchableOpacity
                  onPress={() => {
                    onConfirm?.();
                    onHide();
                  }}
                  style={styles.confirmButton}
                >
                  <Text style={styles.confirmButtonText}>{confirmText}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (onCancel) {
                      onCancel();
                    }
                    onHide();
                  }}
                >
                  <Text style={styles.cancelButtonText}>{cancelText}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderRadius: 20,
    padding: 30,
    width: "100%",
    maxWidth: 400,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    alignItems: "center",
  },
  closeIconContainer: {
    position: "absolute",
    top: 15,
    right: 15,
    padding: 5,
    zIndex: 1,
  },
  buttonContainer: {
    marginTop: 25,
    width: "100%",
  },
  okButton: {
    backgroundColor: "#E58924", // Couleur jaune
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 40,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  okButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFF",
  },
  confirmationButtons: {
    flexDirection: "column",
    width: "100%",
    gap: 15,
  },
  cancelButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },
  confirmButton: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    backgroundColor: "#E58924",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    minHeight: 50,
  },
  confirmButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
  },
});

// Hook pour utiliser le modal personnalisé
export function useCustomModal() {
  const [modalConfig, setModalConfig] = React.useState({
    visible: false,
    type: "Félicitation🎉" as
      | "Félicitation🎉"
      | "error"
      | "warning"
      | "info"
      | "confirmation"
      | "quit",
    title: "",
    message: "",
    showCloseButton: true,
    autoHide: false,
    autoHideDelay: 3000,
    onConfirm: undefined as (() => void) | undefined,
    onCancel: undefined as (() => void) | undefined,
    onAutoHide: undefined as (() => void) | undefined,
    confirmText: "Confirmer",
    cancelText: "Annuler",
  });

  const showModal = React.useCallback(
    (config: {
      type?:
        | "Félicitation🎉"
        | "error"
        | "warning"
        | "info"
        | "confirmation"
        | "quit";
      title?: string;
      message: string;
      showCloseButton?: boolean;
      autoHide?: boolean;
      autoHideDelay?: number;
      onConfirm?: () => void;
      onCancel?: () => void;
      onAutoHide?: () => void;
      confirmText?: string;
      cancelText?: string;
    }) => {
      setModalConfig((prev) => ({
        ...prev,
        visible: true,
        ...config,
      }));
    },
    []
  );

  const hideModal = React.useCallback(() => {
    setModalConfig((prev) => ({ ...prev, visible: false }));
  }, []);

  const showSuccess = React.useCallback(
    (
      message: string,
      title?: string,
      autoHide?: boolean,
      onAutoHide?: () => void
    ) => {
      showModal({
        type: "Félicitation🎉",
        title: title || "Félicitation🎉",
        message,
        autoHide,
        onAutoHide,
      });
    },
    [showModal]
  );

  const showError = React.useCallback(
    (message: string, title?: string, autoHide?: boolean) => {
      showModal({
        type: "error",
        title: title || "Erreur",
        message,
        autoHide,
      });
    },
    [showModal]
  );

  const showWarning = React.useCallback(
    (message: string, title?: string, autoHide?: boolean) => {
      showModal({
        type: "warning",
        title: title || "Attention",
        message,
        autoHide,
      });
    },
    [showModal]
  );

  const showInfo = React.useCallback(
    (message: string, title?: string, autoHide?: boolean) => {
      showModal({
        type: "info",
        title: title || "Information",
        message,
        autoHide,
      });
    },
    [showModal]
  );

  const showConfirmation = React.useCallback(
    (
      message: string,
      onConfirm: () => void,
      title?: string,
      confirmText?: string,
      cancelText?: string
    ) => {
      showModal({
        type: "confirmation",
        title: title || "Confirmation",
        message,
        onConfirm,
        confirmText,
        cancelText,
      });
    },
    [showModal]
  );

  const showQuit = React.useCallback(
    (
      message: string,
      onConfirm: () => void,
      onCancel?: () => void,
      title?: string,
      confirmText?: string,
      cancelText?: string
    ) => {
      showModal({
        type: "quit",
        title: title || "Attention!",
        message,
        onConfirm,
        onCancel,
        confirmText: confirmText || "Enregistrer les modifications",
        cancelText: cancelText || "Quitter",
      });
    },
    [showModal]
  );

  const renderModal = React.useCallback(() => {
    return (
      <CustomModal
        visible={modalConfig.visible}
        onHide={hideModal}
        type={modalConfig.type}
        title={modalConfig.title}
        message={modalConfig.message}
        showCloseButton={modalConfig.showCloseButton}
        autoHide={modalConfig.autoHide}
        autoHideDelay={modalConfig.autoHideDelay}
        onConfirm={modalConfig.onConfirm}
        onAutoHide={modalConfig.onAutoHide}
        confirmText={modalConfig.confirmText}
        cancelText={modalConfig.cancelText}
      />
    );
  }, [modalConfig, hideModal]);

  return {
    showModal,
    hideModal,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showConfirmation,
    showQuit,
    renderModal,
    isVisible: modalConfig.visible,
  };
}
