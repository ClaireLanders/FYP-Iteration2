// hooks/useListings.ts
// Hook for fetching available listings

import { useState, useEffect } from 'react';
import { listingService } from '../services/listingService';
import type { Listing } from '../services/types';

export const useListings = () => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchListings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listingService.getAvailable();
      setListings(data);
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  return { listings, loading, error, refetch: fetchListings };
};