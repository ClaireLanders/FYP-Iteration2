// components/Browse/ListingBrowser.tsx
// Component for browsing and claiming available listings

import React, { useState } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, View } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { ClaimableItem } from './ClaimableItem';
import { useListings } from '../../hooks/useListings';
import { claimService } from '../../services/claimService';
import type { Listing } from '../../services/types';

// TODO: Replace with actual user context
const USER_ID = '10e30991-20d0-4580-a48e-6664cab10323'; // Charity user from your original code

export const ListingBrowser = () => {
  const { listings, loading, refetch } = useListings();
  const [selectedListing, setSelectedListing] = useState<string | null>(null);
  const [claimQuantities, setClaimQuantities] = useState<Record<string, number>>({});
  const [claiming, setClaiming] = useState(false);

  const handleListingSelect = (listingId: string) => {
    setSelectedListing(listingId === selectedListing ? null : listingId);
    setClaimQuantities({}); // Reset quantities when switching listings
  };

  const handleClaimQuantityChange = (itemId: string, quantity: number) => {
    setClaimQuantities((prev) => ({
      ...prev,
      [itemId]: quantity,
    }));
  };

  const handleClaim = async () => {
    if (!selectedListing) return;

    const items = Object.entries(claimQuantities)
      .filter(([_, qty]) => qty > 0)
      .map(([itemId, quantity]) => ({
        listing_line_item_id: itemId,
        quantity,
      }));

    if (items.length === 0) {
      Alert.alert('No Items', 'Please select at least one item to claim.');
      return;
    }

    try {
      setClaiming(true);
      await claimService.create({
        user_id: USER_ID,
        items,
      });

      Alert.alert('Success', 'Items claimed successfully!');
      setClaimQuantities({});
      setSelectedListing(null);
      refetch(); // Refresh listings
    } catch (error) {
      Alert.alert('Error', 'Failed to claim items. Please try again.');
      console.error('Error claiming items:', error);
    } finally {
      setClaiming(false);
    }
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
        <ThemedText style={styles.emptyText}>No listings available</ThemedText>
      </ThemedView>
    );
  }

  const activeListing = listings.find((l) => l.listing_id === selectedListing);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Available Listings
      </ThemedText>

      <ScrollView style={styles.content}>
        {listings.map((listing) => (
          <View key={listing.listing_id}>
            <TouchableOpacity
              style={[
                styles.listingCard,
                selectedListing === listing.listing_id && styles.listingCardSelected,
              ]}
              onPress={() => handleListingSelect(listing.listing_id)}
            >
              <ThemedText style={styles.orgName}>{listing.org_name}</ThemedText>
              <ThemedText style={styles.branchName}>{listing.branch_name}</ThemedText>
              <ThemedText style={styles.address}>{listing.branch_address}</ThemedText>
            </TouchableOpacity>

            {selectedListing === listing.listing_id && (
              <ThemedView style={styles.itemsContainer}>
                {listing.items.map((item) => (
                  <ClaimableItem
                    key={item.listing_line_item_id}
                    item={item}
                    claimQuantity={claimQuantities[item.listing_line_item_id] || 0}
                    onClaimQuantityChange={(qty) =>
                      handleClaimQuantityChange(item.listing_line_item_id, qty)
                    }
                  />
                ))}

                <TouchableOpacity
                  style={[styles.claimButton, claiming && styles.claimButtonDisabled]}
                  onPress={handleClaim}
                  disabled={claiming}
                >
                  <ThemedText style={styles.claimButtonText}>
                    {claiming ? 'Claiming...' : 'Claim Items'}
                  </ThemedText>
                </TouchableOpacity>
              </ThemedView>
            )}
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
  listingCard: {
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  listingCardSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#e6f2ff',
  },
  orgName: {
    fontSize: 18,
    fontWeight: '600',
  },
  branchName: {
    fontSize: 16,
    marginTop: 4,
  },
  address: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  itemsContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
  },
  claimButton: {
    backgroundColor: '#28a745',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  claimButtonDisabled: {
    backgroundColor: '#ccc',
  },
  claimButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});