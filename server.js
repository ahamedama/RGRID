const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

// Serve static files
app.use(express.static(path.join(__dirname)));

// Import simulation data generator
const generateSimulationData = require('./simulationGeneratorBKPFIRST');

// API endpoint for simulation data
app.get('/api/simulation-data', (req, res) => {
    const data = generateSimulationData();
    res.json(data);
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});