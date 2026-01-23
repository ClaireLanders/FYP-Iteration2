// hooks/useProducts.ts
// Hook for fetching products by branch

import { useState, useEffect } from 'react';
import { productService } from '../services/productService';
import type { Product } from '../services/types';

export const useProducts = (branchId: string) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await productService.getByBranch(branchId);
        setProducts(data);
      } catch (err) {
        setError(err as Error);
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };

    if (branchId) {
      fetchProducts();
    }
  }, [branchId]);

  return { products, loading, error };
};