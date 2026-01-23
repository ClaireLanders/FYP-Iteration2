// components/Listing/ProductQuantityInput.tsx
// Component for entering quantity for a product

import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import type { Product } from '../../services/types';

interface ProductQuantityInputProps {
  product: Product;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
}

export const ProductQuantityInput: React.FC<ProductQuantityInputProps> = ({
  product,
  quantity,
  onQuantityChange,
}) => {
  const handleChange = (text: string) => {
    const num = parseInt(text, 10);
    if (!isNaN(num) && num >= 0) {
      onQuantityChange(num);
    } else if (text === '') {
      onQuantityChange(0);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.productName}>{product.product_name}</ThemedText>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={quantity > 0 ? quantity.toString() : ''}
        onChangeText={handleChange}
        placeholder="0"
        placeholderTextColor="#999"
      />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  productName: {
    flex: 1,
    fontSize: 16,
  },
  input: {
    width: 80,
    height: 40,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    textAlign: 'center',
    backgroundColor: '#fff',
  },
});