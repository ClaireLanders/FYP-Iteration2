import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
} from 'react-native';

import api from '@/lib/api';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';

type ListingItem = {
  id: number | string;
  title: string;
  description?: string;
};

export default function ManageListings() {
  const [items, setItems] = useState<ListingItem[]>([]);
  const background = useThemeColor({}, 'background');

  useEffect(() => {
    fetchMine();
  }, []);

  async function fetchMine() {
    try {
      const res = await api.get<ListingItem[]>('/listings/mine');
      setItems(res.data ?? []);
    } catch (err) {
      console.warn(err);
    }
  }

  async function handleCancel(id: number | string) {
    try {
      await api.delete(`/listings/${id}`);
      Alert.alert('Cancelled', 'Listing cancelled');
      fetchMine();
    } catch (err) {
      console.warn(err);
      Alert.alert('Error', 'Failed to cancel listing');
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <ThemedText type="subtitle">Manage your listings</ThemedText>

      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.info}>
              <ThemedText type="title">{item.title}</ThemedText>
              {item.description ? <ThemedText>{item.description}</ThemedText> : null}
            </View>

            <Pressable style={styles.cancelButton} onPress={() => handleCancel(item.id)}>
              <ThemedText type="link">Cancel</ThemedText>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={<ThemedText>No listings created yet.</ThemedText>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 8,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.01)',
    marginVertical: 6,
  },
  info: {
    flex: 1,
    paddingRight: 8,
  },
  cancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});