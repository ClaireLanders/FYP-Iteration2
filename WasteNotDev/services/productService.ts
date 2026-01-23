// services/productService.ts
// Product-related API calls

import { api } from './api';
import type { Product } from './types';

export const productService = {
  /**
   * Getting all products available for a specific branch
   */
  getByBranch: async (branchId: string): Promise<Product[]> => {
    const response = await api.get('/get_products',
        {params: {branch_id: branchId},
        });
    return response.data;
  },
};