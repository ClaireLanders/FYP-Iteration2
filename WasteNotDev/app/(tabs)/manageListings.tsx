import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';

import api from '@/lib/api';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';

type Listing = {
  listing_id:string;
  title: string;
  description?: string;
  quantity?: number;
  image?: string;
};

export default function ManageListings() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editDescription, setEditDescription] = useState<string>('');
  const [savingId, setSavingId] = useState<number | string | null>(null);
  const background = useThemeColor({}, 'background');

  useEffect(() => {
    fetchMine();
  }, []);

  async function fetchMine() {
    setLoading(true);
    try {
      const res = await api.get<Listing[]>('/listings/mine');
      setItems(res.data ?? []);
    } catch (err) {
      console.warn('Failed to fetch mine', err);
      Alert.alert('Network error', 'Could not load your listings. Make sure the backend is running and reachable.');
    } finally {
      setLoading(false);
    }
  }

  function beginEdit(item: Listing) {
    setEditingId(item.id);
    setEditTitle(item.title ?? '');
    setEditDescription(item.description ?? '');
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTitle('');
    setEditDescription('');
  }

  async function saveEdit(id: number | string) {
    setSavingId(id);
    try {
      await api.put(`/listings/${id}`, {
        title: editTitle,
        description: editDescription,
      });
      Alert.alert('Saved', 'Listing updated.');
      cancelEdit();
      fetchMine();
    } catch (err) {
      console.warn('Failed to save', err);
      Alert.alert('Error', 'Failed to save listing. Check the backend and try again.');
    } finally {
      setSavingId(null);
    }
  }

  async function handleCancel(id: number | string) {
    Alert.alert('Confirm', 'Are you sure you want to cancel/delete this listing?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/listings/${id}`);
            Alert.alert('Cancelled', 'Listing cancelled.');
            fetchMine();
          } catch (err) {
            console.warn('Failed to cancel', err);
            Alert.alert('Error', 'Failed to cancel listing.');
          }
        },
      },
    ]);
  }

  function renderItem({ item }: { item: Listing }) {
    const isEditing = editingId === item.id;
    return (
      <View style={styles.row}>
        <View style={styles.info}>
          {isEditing ? (
            <>
              <TextInput
                value={editTitle}
                onChangeText={setEditTitle}
                placeholder="Title"
                style={styles.input}
              />
              <TextInput
                value={editDescription}
                onChangeText={setEditDescription}
                placeholder="Description"
                style={[styles.input, styles.multiline]}
                multiline
                numberOfLines={3}
              />
            </>
          ) : (
            <>
              <ThemedText type="title">{item.title}</ThemedText>
              {item.description ? <ThemedText>{item.description}</ThemedText> : null}
            </>
          )}
        </View>

        <View style={styles.actions}>
          {isEditing ? (
            <>
              <Pressable
                style={styles.saveButton}
                onPress={() => saveEdit(item.id)}
                disabled={savingId === item.id}
              >
                {savingId === item.id ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <ThemedText type="link">Save</ThemedText>
                )}
              </Pressable>

              <Pressable style={styles.cancelButton} onPress={cancelEdit}>
                <ThemedText>Cancel</ThemedText>
              </Pressable>
            </>
          ) : (
            <>
              <Pressable style={styles.editButton} onPress={() => beginEdit(item)}>
                <ThemedText type="link">Edit</ThemedText>
              </Pressable>

              <Pressable style={styles.cancelButton} onPress={() => handleCancel(item.id)}>
                <ThemedText>Cancel</ThemedText>
              </Pressable>
            </>
          )}
        </View>
      </View>
    );
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor: background }]}>
      <ThemedText type="subtitle">Manage your listings</ThemedText>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 12 }} />
      ) : items.length === 0 ? (
        <ThemedText style={{ marginTop: 8 }}>No listings created yet.</ThemedText>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => String(i.id)}
          renderItem={renderItem}
          contentContainerStyle={{ paddingVertical: 8 }}
          // If you place this FlatList inside a page-level ScrollView,
          // you may need to set scrollEnabled={false} on the FlatList to avoid nested VirtualizedList warnings.
        />
      )}
    </ThemedView>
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.01)',
    marginVertical: 6,
  },
  info: {
    flex: 1,
    paddingRight: 8,
  },
  actions: {
    justifyContent: 'center',
    alignItems: 'flex-end',
    minWidth: 88,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    padding: 8,
    borderRadius: 6,
    backgroundColor: 'transparent',
    marginTop: 6,
  },
  multiline: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  editButton: {
    marginBottom: 8,
  },
  saveButton: {
    marginBottom: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
});