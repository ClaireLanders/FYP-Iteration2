// components/Listing/ListingForm.tsx
// Main form for creating a new listing

import React, { useState } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { ProductQuantityInput } from './ProductQuantityInput';
import { useProducts } from '../../hooks/useProducts';
import { listingService } from '../../services/listingService';

// TODO: Replace these with actual user context or props
const BRANCH_ID = '03a897a0-e271-4174-aed2-d283a888dbae';
const USER_BRANCH_ID = '0ca58dd2-df98-42ee-b0a4-f6b43c00a3d8';

export const ListingForm = () => {
  const { products, loading } = useProducts(BRANCH_ID);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);

  const handleQuantityChange = (productId: string, quantity: number) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: quantity,
    }));
  };

  const handleSave = async () => {
    // Filter out items with quantity > 0
    const items = Object.entries(quantities)
      .filter(([_, qty]) => qty > 0)
      .map(([productId, quantity]) => ({
        product_id: productId,
        quantity,
      }));

    if (items.length === 0) {
      Alert.alert('No Items', 'Please add at least one item to the listing.');
      return;
    }

    try {
      setSaving(true);
      await listingService.create({
        user_branch_id: USER_BRANCH_ID,
        items,
      });

      Alert.alert('Success', 'Listing created successfully!');

      // Reset quantities
      setQuantities({});
    } catch (error) {
      Alert.alert('Error', 'Failed to create listing. Please try again.');
      console.error('Error creating listing:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.centerContainer}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Create Tonight's Listing
      </ThemedText>

      <ScrollView style={styles.productList}>
        {products.map((product) => (
          <ProductQuantityInput
            key={product.product_id}
            product={product}
            quantity={quantities[product.product_id] || 0}
            onQuantityChange={(qty) => handleQuantityChange(product.product_id, qty)}
          />
        ))}
      </ScrollView>

      <TouchableOpacity
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <ThemedText style={styles.saveButtonText}>
          {saving ? 'Saving...' : 'Save Listing'}
        </ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    padding: 16,
    paddingBottom: 8,
  },
  productList: {
    flex: 1,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});