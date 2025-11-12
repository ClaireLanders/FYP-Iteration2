// This file creates an instance of axios with the base url
// This file is handy, because I won't need to re[eat the base url in every component
// This is adapted from (Tech With Tim,2024)
import axios from 'axios';


// Can change the endpoint here, and the entire app will go to use a different backend
const api= axios.create({
    baseURL: "http://localhost:8000"
});

// Exporting the Axios Instance
export default api;



// REFERENCES
// Tech With Tim, (2024, November 19). How to Create a FastAPI & React Project-Python Backend + React Frontend.
// Retrieved from youtube.com: https://www.youtube.com/watch?v=aSdVU9-SxH4
//
// NeuralNine. (2023, March 7). PostgreSQL in Python. Retrieved from youttube.com: https://www.youtube.com/watch?v=miEFm1CyjfM&t=33s
//
