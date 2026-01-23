// services/listingService.ts
// Listing-related API calls

import { api } from './api';
import type { Listing, CreateListingRequest, UpdateListingItemRequest } from './types';

export const listingService = {
  /**
   * Get all available listings (for browsing)
   */
  getAvailable: async (): Promise<Listing[]> => {
    const response = await api.get('/listings');
    return response.data;
  },

  /**
   * Get listings created by a specific branch
   */
  getByBranch: async (branchId: string): Promise<Listing[]> => {
    const response = await api.get('/get_listings', {
      params: { branch_id: branchId },
    });
    return response.data;
  },

  /**
   * Create a new listing
   */
  create: async (data: CreateListingRequest): Promise<Listing> => {
    const response = await api.post('/listing', data);
    return response.data;
  },

  /**
   * Update listing line items
   */
  updateItem: async (data: { user_branch_id: string; listing_id: string; items: UpdateListingItemRequest[] }): Promise<void> => {
    await api.patch('/listing/items', data);
  },

  /**
   * Cancel an entire listing
   */
  cancel: async (data: { user_branch_id: string; listing_id: string; items: UpdateListingItemRequest[] }): Promise<void> => {
    await api.post('/listing/cancel', data);
  },
};