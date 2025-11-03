# RGRID Solar System Simulator

A Node.js application that simulates a solar power system with battery management and generates visualization charts using Chart.js.

## Overview

This simulator models a simple solar power system with the following components:
- Solar panel input (simulated day-night cycle)
- Battery voltage monitoring
- Relay control based on AI-style decision making

## Features

- Simulates 100 time steps of system operation
- Models day-night cycle for solar input
- Implements basic battery charging and draining logic
- AI-style decision making for relay control
- Generates a visual chart showing:
  - Sunlight intensity
  - Battery voltage levels
  - Relay state changes

## Dependencies

```json
{
  "dependencies": {
    "canvas": "^3.2.0",
    "chart.js": "^4.5.1"
  }
}
```

## Installation

1. Install Node.js
2. Install Visual Studio Build Tools with "Desktop development with C++" workload
3. Clone this repository
4. Install dependencies:
   ```bash
   npm install
   ```

## Usage

Run the simulation:
```bash
node sim.js
```

The program will generate a `simulation.png` file containing a chart with three plots:
- Orange line: Sunlight intensity (0-3000 units)
- Blue line: Battery voltage (3.2V - 4.3V range)
- Green line: Relay state (0 = OFF, 1 = ON)

## How It Works

### Simulation Parameters
- Time steps: 100
- Battery voltage range: 3.2V - 4.3V
- Sunlight threshold for charging: 1000 units
- Battery voltage threshold: 3.5V

### Decision Logic
The relay control uses the following logic:
- Turns ON if:
  - Sunlight > 1000 units AND
  - Battery voltage > 3.5V
- When ON:
  - Battery charges at 0.02V per step
- When OFF:
  - Battery drains at 0.015V per step

### Visualization
The simulation results are plotted using Chart.js and saved as a PNG file:
- X-axis: Time steps (0-100)
- Y-axis: 
  - Sunlight intensity (0-3000)
  - Battery voltage (3.2V - 4.3V)
  - Relay state (0/1)

## Output
The simulation generates a file named `simulation.png` in the project directory, showing the system behavior over time.