
// This is adapted from (Tech With Tim, 2024)
// this file shows products for a store branch and lets the store worker input quantities of their products to post listings
import React, {useEffect, useState} from 'react';
import api from "../api.js";

// these are hard-coded ids for the moment
// user_branch_id
const UserBranchID = '09f6bc30-291d-4e1e-b30a-2a74a551c765';
// branch_id
const BranchID = 'ee9e5aec-6165-4c2f-a1ec-910ef7e0f9c8';


export default function Products() {
  const [products, setProducts] = useState([]); // get all products from this branch
  const [qty, setQty] = useState({}); // the users input
  const [saving, setSaving] = useState(false); // sending listing to server

// loading the branch's products
  useEffect(() => {
    (async () => {
      try {
        // calling the api
        const r = await api.get('/get_products', {
          params: {branch_id: BranchID},
        });
        setProducts(r.data);
      } catch (e) {
        console.error(e);
        alert('Failed to load products');
      }
    })();
  }, []);

  const onSave = async () => {
    const items = products.map(p => ({
      product_id: p.product_id,
      // allow zero
      quantity: Number(qty[p.product_id] ?? 0),
    }));

    // posting the listing we made
    setSaving(true);
    try {
      const r = await api.post('/listing', {
        user_branch_id: UserBranchID,
        items,
      });
      alert(`Listing created: ${r.data.listing_id}`);
      setQty({});
    } catch (e) {
      console.error(e);
      alert('Failed to create listing');
    } finally {
      setSaving(false);
    }
  };



// the user interface, returns the products for the branch and user can enter a quantity to make a claim
  return (
    <div>
      <h2>Create Tonight's Listing</h2>
      <div>
        {products.map(p => (
          <div key={p.product_id} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <div style={{ width: 240 }}>{p.product_name}</div>
            <input
              type="number"
              min="0"
              value={qty[p.product_id] ?? 0}
              onChange={e => setQty(prev => ({...prev, [p.product_id]: e.target.value}))}
              style={{ width: 100 }}
            />
          </div>
        ))}
      </div>

      <button disabled={saving} onClick={onSave}>
        {saving ? 'Saving…' : 'Save Listing'}
      </button>
    </div>
  );
}

// REFERENCES
// Tech With Tim, (2024, November 19). How to Create a FastAPI & React Project-Python Backend + React Frontend.
// Retrieved from youtube.com: https://www.youtube.com/watch?v=aSdVU9-SxH4
//
// NeuralNine. (2023, March 7). PostgreSQL in Python. Retrieved from youttube.com: https://www.youtube.com/watch?v=miEFm1CyjfM&t=33s


