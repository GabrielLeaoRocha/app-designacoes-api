import React from 'react';
import { View } from 'react-native';

/**
 * Simple grid system for layout
 * - Grid: container with padding
 * - Row: horizontal row
 * - Col: proportional flex column
 */
export function Grid({ children, style }) {
  return <View style={[{ padding: 16 }, style]}>{children}</View>;
}

export function Row({ children, style }) {
  return <View style={[{ flexDirection: 'row', marginBottom: 12 }, style]}>{children}</View>;
}

export function Col({ children, span = 1, style }) {
  return <View style={[{ flex: span }, style]}>{children}</View>;
}

export default { Grid, Row, Col };
