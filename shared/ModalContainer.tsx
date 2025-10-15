import React from 'react';
import { Dimensions, DimensionValue, Modal, Platform, View, ViewStyle } from 'react-native';
import { FdbView } from '../components/Utils';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface ModalContainerProps {
  visible: boolean;
  onRequestClose: () => void;
  children: React.ReactNode;
  width?: DimensionValue;
  height?: DimensionValue;
  maxHeight?: DimensionValue;
  minHeight?: DimensionValue;
  maxWidth?: DimensionValue;
  minWidth?: DimensionValue;
  style?: ViewStyle;
}

export const ModalContainer: React.FC<ModalContainerProps> = ({
  visible,
  onRequestClose,
  children,
  width = "90%",
  height = "80%",
  maxHeight = Platform.OS === "ios" ? "90%" : "95%",
  minHeight = Platform.OS === "ios" ? "50%" : "60%",
  maxWidth = Platform.OS === "web" ? 700 : "95%",
  minWidth = "80%",
  style,
}) => {
  return (
    <Modal 
      visible={visible} 
      transparent 
      animationType="fade" 
      onRequestClose={onRequestClose}
      statusBarTranslucent={false}
    >
      <FdbView style={{ 
        flex: 1, 
        backgroundColor: "rgba(0,0,0,0.5)", 
        justifyContent: "center", 
        alignItems: "center", 
        paddingTop: Platform.OS === "ios" ? 40 : 20,
        paddingBottom: Platform.OS === "ios" ? 40 : 20,
        paddingHorizontal: Platform.OS === "web" ? 40 : 20
      }}>
        <FdbView style={{
          backgroundColor: "#FFF", 
          borderRadius: 16, 
          width,
          height,
          maxWidth,
          minWidth,
          maxHeight,
          minHeight,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 10,
          ...style,
        }}>
          {children}
        </FdbView>
      </FdbView>
    </Modal>
  );
};

export default ModalContainer;
