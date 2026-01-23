// components/Manage/ListingEditor.tsx
// Component for editing and canceling listings

import React from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, View } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { EditableLineItem } from './EditableLineItem';
import { useListingManagement } from '../../hooks/useListingManagement';

// TODO: Replace with actual user context
const BRANCH_ID = '03a897a0-e271-4174-aed2-d283a888dbae';
const USER_BRANCH_ID = '0ca58dd2-df98-42ee-b0a4-f6b43c00a3d8';

export const ListingEditor = () => {
  const { listings, loading, updateItem, cancelListing } = useListingManagement(BRANCH_ID, USER_BRANCH_ID);

  const handleCancel = (listing: any) => {
    Alert.alert(
      'Cancel Listing',
      'Are you sure you want to cancel this entire listing?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              // Set all items to quantity 0
              const items = listing.items.map((item: any) => ({
                listing_line_item_id: item.listing_line_item_id,
                quantity: 0,
              }));
              await cancelListing(listing.listing_id, items);
              Alert.alert('Success', 'Listing cancelled successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel listing.');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <ThemedView style={styles.centerContainer}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (listings.length === 0) {
    return (
      <ThemedView style={styles.centerContainer}>
        <ThemedText style={styles.emptyText}>No active listings</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Manage Your Listings
      </ThemedText>

      <ScrollView style={styles.content}>
        {listings.map((listing) => (
          <View key={listing.listing_id} style={styles.listingContainer}>
            <ThemedView style={styles.listingHeader}>
              <View>
                <ThemedText style={styles.listingDate}>
                  {listing.created_at
                    ? new Date(listing.created_at).toLocaleDateString()
                    : 'Recent Listing'}
                </ThemedText>
                <ThemedText style={styles.itemCount}>
                  {listing.items.length} item{listing.items.length !== 1 ? 's' : ''}
                </ThemedText>
              </View>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => handleCancel(listing)}
              >
                <ThemedText style={styles.cancelButtonText}>Cancel Listing</ThemedText>
              </TouchableOpacity>
            </ThemedView>

            <ThemedView style={styles.itemsContainer}>
              {listing.items.map((item) => (
                <EditableLineItem
                  key={item.listing_line_item_id}
                  item={item}
                  listingId={listing.listing_id}
                  onUpdate={updateItem}
                />
              ))}
            </ThemedView>
          </View>
        ))}
      </ScrollView>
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
  content: {
    flex: 1,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  listingContainer: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  listingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  listingDate: {
    fontSize: 16,
    fontWeight: '600',
  },
  itemCount: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  cancelButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  itemsContainer: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    overflow: 'hidden',
  },
});