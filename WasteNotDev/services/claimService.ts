// services/claimService.ts
// Claim-related API calls

import { api } from './api';
import type { ClaimRequest } from './types';

export const claimService = {
  /**
   * Create a claim for items from a listing
   */
  create: async (data: ClaimRequest): Promise<void> => {
    await api.post('/claims', {
      user_id: data.user_id,
      items: data.items,
    });
  },
};