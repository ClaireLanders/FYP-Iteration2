import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Image,
  Pressable,
  Alert,
} from 'react-native';

import api from '@/lib/api';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';

type ListingItem = {
  listing_id?: string;
  org_name?: string;
  branch_name?: string;
  items?: any[];
  id?: string | number;
};

export default function Listings() {
  const [items, setItems] = useState<ListingItem[]>([]);
  const background = useThemeColor({}, 'background');

  useEffect(() => {
    void fetchListings();
  }, []);

  async function fetchListings(): Promise<void> {
    try {
      const res = await api.get<ListingItem[]>('/listings');
      setItems(res.data ?? []);
    } catch (err) {
      console.warn('Failed to fetch listings', err);
      Alert.alert('Network error', 'Could not load listings. Check backend and BACKEND_URL.');
    }
  }

  async function handleCreateExample() {
    try {
      await api.post('/listings', {
        org_name: 'Demo Org',
        branch_name: 'Demo Branch',
        items: [{ product_id: 'demo-product', quantity: 2 }],
      });
      Alert.alert('Created', 'Example listing created');
      void fetchListings();
    } catch (err) {
      console.warn('Failed to create example listing', err);
      Alert.alert('Error', 'Failed to create listing');
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <ThemedText type="subtitle">Create / View Listings</ThemedText>

      <FlatList<ListingItem>
        data={items}
        keyExtractor={(i, index) => String(i.listing_id ?? i.id ?? index)}
        renderItem={({ item }: { item: ListingItem }) => {
          const title = item.org_name
            ? `${item.org_name}${item.branch_name ? ' — ' + item.branch_name : ''}`
            : (item.listing_id ?? String(item.id ?? ''));

          const firstItem = Array.isArray(item.items) && item.items.length > 0 ? item.items[0] : null;

          return (
            <View style={styles.card}>
              {firstItem && firstItem.image ? (
                <Image source={{ uri: firstItem.image }} style={styles.image} />
              ) : null}
              <View style={styles.cardContent}>
                <ThemedText type="title">{title}</ThemedText>
                {firstItem ? <ThemedText>{firstItem.product_name ?? firstItem.product_id ?? ''}</ThemedText> : null}
                <Pressable
                  style={styles.button}
                  onPress={() => {
                    Alert.alert('Listing', `Selected: ${title}`);
                  }}
                >
                  <ThemedText type="link">Open</ThemedText>
                </Pressable>
              </View>
            </View>
          );
        }}
        contentContainerStyle={{ paddingVertical: 8 }}
      />

      <Pressable style={styles.createButton} onPress={handleCreateExample}>
        <ThemedText type="link">Create example listing</ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 8,
  },
  card: {
    flexDirection: 'row',
    padding: 12,
    marginVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderWidth: 6,
    borderColor: '#E6E6E6',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 6,
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
  },
  button: {
    marginTop: 8,
  },
  createButton: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
});