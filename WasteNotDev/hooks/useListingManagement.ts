// hooks/useListingManagement.ts
// Hook for managing listings (edit/cancel)

import { useState, useEffect } from 'react';
import { listingService } from '../services/listingService';
import type { Listing } from '../services/types';

export const useListingManagement = (branchId: string, userBranchId: string) => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchListings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listingService.getByBranch(branchId);
      setListings(data);
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (branchId) {
      fetchListings();
    }
  }, [branchId]);

  const updateItem = async (listingId: string, listingLineItemId: string, quantity: number) => {
    try {
      await listingService.updateItem({
        user_branch_id: userBranchId,
        listing_id: listingId,
        items: [{ listing_line_item_id: listingLineItemId, quantity }],
      });
      await fetchListings(); // Refresh the list
    } catch (err) {
      console.error('Error updating item:', err);
      throw err;
    }
  };

  const cancelListing = async (listingId: string, items: Array<{ listing_line_item_id: string; quantity: number }>) => {
    try {
      await listingService.cancel({
        user_branch_id: userBranchId,
        listing_id: listingId,
        items,
      });
      await fetchListings(); // Refresh the list
    } catch (err) {
      console.error('Error canceling listing:', err);
      throw err;
    }
  };

  return { listings, loading, error, refetch: fetchListings, updateItem, cancelListing };
};