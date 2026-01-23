// components/Browse/ClaimableItem.tsx
// Component for displaying a single listing item that can be claimed

import React, { useState } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import type { ListingLineItem } from '../../services/types';

interface ClaimableItemProps {
  item: ListingLineItem;
  claimQuantity: number;
  onClaimQuantityChange: (quantity: number) => void;
}

export const ClaimableItem: React.FC<ClaimableItemProps> = ({
  item,
  claimQuantity,
  onClaimQuantityChange,
}) => {
  const handleChange = (text: string) => {
    const num = parseInt(text, 10);
    if (!isNaN(num) && num >= 0 && num <= item.quantity) {
      onClaimQuantityChange(num);
    } else if (text === '') {
      onClaimQuantityChange(0);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.itemInfo}>
        <ThemedText style={styles.productName}>{item.product_name}</ThemedText>
        <ThemedText style={styles.available}>Available: {item.quantity}</ThemedText>
      </View>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={claimQuantity > 0 ? claimQuantity.toString() : ''}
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
  itemInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '500',
  },
  available: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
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