import React from 'react';
import { View, StyleSheet } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';

import Listings from '@/components/Listing';
import ManageListings from '@/components/ManageListings';
import Browse from '@/components/Browsing';

export default function Index() {
  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <ThemedText type="title">WasteNot FoodRescue</ThemedText>

        {/* Shop worker: create & view listings */}
        <Listings />

        {/* Shop worker: edit or cancel existing listings */}
        <ManageListings />

        {/* Volunteer: browse & claim */}
        <Browse />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 20,
  },
});