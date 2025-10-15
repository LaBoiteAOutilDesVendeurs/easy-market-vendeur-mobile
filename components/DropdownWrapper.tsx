import { Platform, View, ViewStyle } from 'react-native';

interface DropdownWrapperProps {
  children: React.ReactNode;
  zIndex?: number;
}

export const DropdownWrapper = ({ children, zIndex }: DropdownWrapperProps) => {
  const style: ViewStyle = Platform.OS === 'web' 
    ? { position: 'relative', zIndex } 
    : {};

  return (
    <View style={style}>
      {children}
    </View>
  );
};
