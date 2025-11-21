// This file renders the root React component to display the apps header and two main sections on one page
// this is adapted from (Tech With Tim, 2024)

import React from 'react';
import './App.css';
import Products from './components/Listing.jsx';
import Browse from './components/Browsing.jsx';
import EditListings from './components/ManageListings.jsx';

const App = () => {
  return (
    <div className="App">
      <header className="App-header">
        <h1>WasteNot FoodRescue Frontend</h1>
      </header>
      <main>
        {/*shop worker: create listing */}
        <Products />
        {/*shop worker: edit or cancel existing listings */}
        <EditListings />
        <hr />
        {/* volunteer browse & claim */}
        <Browse />
      </main>
    </div>
  );
};

export default App;


// REFERENCES
// Tech With Tim, (2024, November 19). How to Create a FastAPI & React Project-Python Backend + React Frontend.
// Retrieved from youtube.com: https://www.youtube.com/watch?v=aSdVU9-SxH4
//
// NeuralNine. (2023, March 7). PostgreSQL in Python. Retrieved from youttube.com: https://www.youtube.com/watch?v=miEFm1CyjfM&t=33s
