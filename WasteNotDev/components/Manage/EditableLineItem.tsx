// components/Manage/EditableLineItem.tsx
// Component for editing a listing line item

import React, { useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import type { ListingLineItem } from '../../services/types';

interface EditableLineItemProps {
  item: ListingLineItem;
  listingId: string;
  onUpdate: (listingId: string, itemId: string, quantity: number) => Promise<void>;
}

export const EditableLineItem: React.FC<EditableLineItemProps> = ({ item, listingId, onUpdate }) => {
  const [quantity, setQuantity] = useState(item.quantity.toString());
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleChange = (text: string) => {
    setQuantity(text);
    setEditing(true);
  };

  const handleSave = async () => {
    const num = parseInt(quantity, 10);
    if (isNaN(num) || num < 0) {
      Alert.alert('Invalid Quantity', 'Please enter a valid quantity.');
      return;
    }

    try {
      setSaving(true);
      await onUpdate(listingId, item.listing_line_item_id, num);
      setEditing(false);
      Alert.alert('Success', 'Quantity updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update quantity.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.itemInfo}>
        <ThemedText style={styles.productName}>{item.product_name}</ThemedText>
      </View>

      <View style={styles.controls}>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={quantity}
          onChangeText={handleChange}
          editable={!saving}
        />

        {editing && (
          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            <ThemedText style={styles.saveButtonText}>
              {saving ? '...' : '✓'}
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>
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
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  saveButton: {
    width: 40,
    height: 40,
    backgroundColor: '#28a745',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});