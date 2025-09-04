import React from 'react';
import { Text as RNText } from 'react-native';

/**
 * Text padrão do app
 */
export default function Text({ children, style, ...props }) {
  return (
    <RNText style={[{ color: '#111', fontSize: 16 }, style]} {...props}>
      {children}
    </RNText>
  );
}
