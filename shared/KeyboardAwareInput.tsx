import React, { useEffect, useRef } from 'react';
import { Platform, TextInput, TextInputProps } from 'react-native';

interface KeyboardAwareInputProps extends TextInputProps {
  onFocus?: () => void;
  onBlur?: () => void;
  scrollToInput?: () => void;
}

export const KeyboardAwareInput: React.FC<KeyboardAwareInputProps> = ({
  onFocus,
  onBlur,
  scrollToInput,
  ...props
}) => {
  const inputRef = useRef<TextInput>(null);

  const handleFocus = () => {
    if (onFocus) {
      onFocus();
    }
    
    // Défilement automatique vers l'input après un court délai
    if (scrollToInput) {
      setTimeout(() => {
        scrollToInput();
      }, Platform.OS === 'ios' ? 300 : 100);
    }
  };

  const handleBlur = () => {
    if (onBlur) {
      onBlur();
    }
  };

  return (
    <TextInput
      ref={inputRef}
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...props}
    />
  );
};

export default KeyboardAwareInput;
