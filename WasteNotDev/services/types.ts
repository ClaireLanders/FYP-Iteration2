// services/types.ts
// Core data types matching my backend API

export interface Product {
  product_id: string;
  product_name: string;
}

export interface ListingLineItem {
  listing_line_item_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
}

export interface Listing {
  listing_id: string;
  org_id: string;
  org_name: string;
  branch_id: string;
  branch_name: string;
  branch_address: string;
  created_at: string;
  items: ListingLineItem[];
}

export interface CreateListingRequest {
  user_branch_id: string;
  items: Array<{
    product_id: string;
    quantity: number;
  }>;
}

export interface UpdateListingItemRequest {
  listing_line_item_id: string;
  quantity: number;
}

export interface ClaimRequest {
  user_id: string;
  items: Array<{
    listing_line_item_id: string;
    quantity: number;
  }>;
}

export interface ApiError {
  message: string;
  status?: number;
}