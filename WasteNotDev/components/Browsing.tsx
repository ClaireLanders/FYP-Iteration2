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

type ListingLine = {
  listing_line_item_id?: string;
  product_id?: string;
  product_name?: string;
  image?: string;
  quantity?: number;
  listing_id?: string;
  org_name?: string;
  branch_name?: string;
};

export default function Browse() {
  const [items, setItems] = useState<ListingLine[]>([]);
  const background = useThemeColor({}, 'background');

  useEffect(() => {
    void fetchAvailable();
  }, []);

  async function fetchAvailable() {
    try {
      const res = await api.get<any[]>('/listings');
      const listings = res.data ?? [];
      const flattened: ListingLine[] = [];
      listings.forEach((l: any) => {
        if (Array.isArray(l.items) && l.items.length > 0) {
          l.items.forEach((it: any) => {
            flattened.push({
              ...it,
              listing_id: l.listing_id,
              org_name: l.org_name,
              branch_name: l.branch_name,
            });
          });
        }
      });
      setItems(flattened);
    } catch (err) {
      console.warn('Failed to fetch available', err);
      Alert.alert('Network error', 'Could not load available items. Check backend and endpoint.');
    }
  }

  async function handleClaim(id?: string) {
    if (!id) {
      Alert.alert('Error', 'Invalid item id');
      return;
    }
    try {
      await api.post(`/listings/${id}/claim`);
      Alert.alert('Claimed', 'You claimed the item — refresh to see changes');
      void fetchAvailable();
    } catch (err) {
      console.warn(err);
      Alert.alert('Error', 'Failed to claim item.');
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <ThemedText type="subtitle">Browse available items</ThemedText>

      <FlatList<ListingLine>
        data={items}
        keyExtractor={(i, idx) => String(i.listing_line_item_id ?? i.product_id ?? idx)}
        renderItem={({ item }: { item: ListingLine }) => (
          <View style={styles.card}>
            {item.image ? <Image source={{ uri: item.image }} style={styles.image} /> : null}
            <View style={styles.cardContent}>
              <ThemedText type="title">{item.product_name ?? item.product_id ?? 'Item'}</ThemedText>
              <ThemedText>{item.org_name ? `${item.org_name} — ${item.branch_name ?? ''}` : ''}</ThemedText>
              <Pressable style={styles.claimButton} onPress={() => handleClaim(item.listing_line_item_id ?? item.product_id)}>
                <ThemedText type="link">Claim</ThemedText>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={<ThemedText>No items available to browse.</ThemedText>}
        contentContainerStyle={{ paddingVertical: 8 }}
      />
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
  claimButton: {
    marginTop: 8,
  },
});