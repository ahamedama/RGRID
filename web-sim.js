let chartInstance = null;
let simulationData = {
    steps: 100,
    sunlight: Array(100).fill(0),
    batteryVoltage: Array(100).fill(4.0),
    relayState: Array(100).fill(0)
};

// Initialize chart data structure
function initializeData() {
    simulationData.sunlight[t] = 0;
    simulationData.relayState[t] = 0;
    if (t > 0) {
        simulationData.batteryVoltage[t] = 4.0;
    }
}

// Fetch data from server
async function fetchSimulationData() {
    try {
        const response = await fetch('/api/simulation-data');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const newData = await response.json();

        // Create a defensive copy of the data with proper initialization
        const safeData = {
            steps: newData.steps || 100,
            sunlight: Array.isArray(newData.sunlight) ? [...newData.sunlight] : Array(100).fill(0),
            batteryVoltage: Array.isArray(newData.batteryVoltage) ? [...newData.batteryVoltage] : Array(100).fill(4.0),
            relayState: Array.isArray(newData.relayState) ? [...newData.relayState] : Array(100).fill(0)
        };

        // Validate received data
        if (!newData || !Array.isArray(newData.sunlight) || !Array.isArray(newData.batteryVoltage) || !Array.isArray(newData.relayState)) {
            throw new Error('Invalid data format received from server');
        }

        // Update simulation data safely
        simulationData = {
            steps: newData.steps || 100,
            sunlight: [...newData.sunlight],
            batteryVoltage: [...newData.batteryVoltage],
            relayState: [...newData.relayState]
        };

        // Update chart with new data
        if (chartInstance) {
            chartInstance.data.labels = [...Array(simulationData.steps).keys()];
            chartInstance.data.datasets[0].data = simulationData.sunlight;
            chartInstance.data.datasets[1].data = simulationData.batteryVoltage;
            chartInstance.data.datasets[2].data = simulationData.relayState;
            chartInstance.update('none'); // Update without animation for smooth refresh
        } else {
            updateChart(); // Create new chart if it doesn't exist
        }

        // Update metrics with validated data
        if (simulationData.sunlight.length > 0) {
            updateMetrics(0);
        }
    } catch (error) {
        console.error('Error fetching simulation data:', error);
        // Keep using existing data on error
    }
}

// Update metrics display and theme
function updateMetrics(index) {
    // Validate input
    if (typeof index !== 'number' || !simulationData) {
        console.warn('Invalid updateMetrics call:', { index, hasData: !!simulationData });
        return;
    }

    // Ensure index is within bounds
    index = Math.max(0, Math.min(index, simulationData.steps - 1));

    // Get values with safe fallbacks
    const currentSunlight = simulationData.sunlight[index] || 0;
    const currentVoltage = simulationData.batteryVoltage[index] || 4.0;
    const isCharging = simulationData.relayState[index] === 1;

    // Safely update DOM elements
    const sunlightElement = document.getElementById('sunlight');
    const voltageElement = document.getElementById('voltage');
    const relayElement = document.getElementById('relay');

    if (sunlightElement) sunlightElement.textContent = currentSunlight.toFixed(0);
    if (voltageElement) voltageElement.textContent = currentVoltage.toFixed(2);
    if (relayElement) relayElement.textContent = isCharging ? 'ON' : 'OFF';

    // Update theme based on charging state
    const body = document.body;
    const batteryIndicator = document.querySelector('.battery-indicator');
    const sunIndicator = document.querySelector('.sun-indicator');
    const bulbIndicator = document.querySelector('.bulb-indicator');

    if (isCharging && body && batteryIndicator) {
        body.classList.remove('pale-mode');
        batteryIndicator.classList.remove('draining');
        batteryIndicator.classList.add('charging');
        batteryIndicator.textContent = 'Charging';

        // Show sun icon, hide bulb
        if (sunIndicator) sunIndicator.classList.add('indicator-active');
        if (bulbIndicator) bulbIndicator.classList.remove('indicator-active');
    } else if (body && batteryIndicator) {
        body.classList.add('pale-mode');
        batteryIndicator.classList.remove('charging');
        batteryIndicator.classList.add('draining');
        batteryIndicator.textContent = 'Draining';

        // Show bulb icon, hide sun
        if (bulbIndicator) bulbIndicator.classList.add('indicator-active');
        if (sunIndicator) sunIndicator.classList.remove('indicator-active');
    }
}

// Initialize or update chart
function updateChart() {
    try {
        const canvas = document.getElementById('simulationChart');
        if (!canvas) {
            console.error('Chart canvas not found');
            return;
        }

        const ctx = canvas.getContext('2d');
        if (chartInstance) {
            chartInstance.destroy();
        }

        chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [...Array(simulationData.steps).keys()],
                datasets: [
                    {
                        label: 'Sunlight',
                        data: simulationData.sunlight,
                        borderColor: 'orange',
                        yAxisID: 'y',
                        tension: 0.4,
                        borderWidth: 2
                    },
                    {
                        label: 'Battery Voltage',
                        data: simulationData.batteryVoltage,
                        borderColor: 'blue',
                        yAxisID: 'y1',
                        tension: 0.4,
                        borderWidth: 2
                    },
                    {
                        label: 'Relay State',
                        data: simulationData.relayState,
                        borderColor: 'green',
                        stepped: true,
                        yAxisID: 'y2',
                        borderWidth: 2
                    },
                    {
                        label: 'AI Confidence',
                        data: simulationData.qValues, // For ML version
                        borderColor: 'purple',
                        yAxisID: 'y3'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 750
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    tooltip: {
                        enabled: true,
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: function (context) {
                                let label = context.dataset.label || '';
                                let value = context.parsed.y;
                                if (label === 'Relay State') {
                                    return `${label}: ${value === 1 ? 'ON' : 'OFF'}`;
                                }
                                return `${label}: ${value.toFixed(2)}`;
                            }
                        }
                    },
                    zoom: {
                        pan: {
                            enabled: true,
                            mode: 'xy',
                            modifierKey: 'ctrl',
                        },
                        zoom: {
                            wheel: {
                                enabled: true,
                                modifierKey: 'ctrl'
                            },
                            pinch: {
                                enabled: true
                            },
                            mode: 'xy',
                            drag: {
                                enabled: true,
                                backgroundColor: 'rgba(74,144,226,0.3)',
                                borderColor: 'rgb(74,144,226)',
                                borderWidth: 1
                            }
                        },
                        limits: {
                            y: { min: 0 },
                            y1: { min: 3.0, max: 4.5 },
                            y2: { min: -0.1, max: 1.1 }
                        }
                    }
                },
                scales: {
                    y: {
                        type: 'linear',
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Sunlight (lux)'
                        },
                        grid: {
                            color: 'rgba(0,0,0,0.1)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        position: 'right',
                        min: 3.0,
                        max: 4.5,
                        title: {
                            display: true,
                            text: 'Battery Voltage (V)'
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    },
                    y2: {
                        type: 'linear',
                        position: 'right',
                        min: -0.1,
                        max: 1.1,
                        title: {
                            display: true,
                            text: 'Relay State'
                        },
                        grid: {
                            drawOnChartArea: false
                        },
                        ticks: {
                            callback: function (value) {
                                return value === 1 ? 'ON' : 'OFF';
                            }
                        }
                    }
                },
                onHover: function (event, elements) {
                    if (!event || !elements) return;
                    try {
                        if (elements.length > 0 && typeof elements[0].index === 'number') {
                            const index = elements[0].index;
                            if (index >= 0 && index < simulationData.steps) {
                                updateMetrics(index);
                            }
                        }
                    } catch (error) {
                        console.warn('Chart hover error:', error);
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error updating chart:', error);
    }
}
// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    (async () => {
        try {
            let fetchInterval;

            // Function to start auto-fetching
            const startAutoFetch = () => {
                fetchInterval = setInterval(fetchSimulationData, 10000);
            };

            // Function to stop auto-fetching
            const stopAutoFetch = () => {
                if (fetchInterval) {
                    clearInterval(fetchInterval);
                    fetchInterval = null;
                }
            };

            // Initial data fetch
            await fetchSimulationData();

            // Create/update the chart
            updateChart();

            // Initialize metrics with first data point
            if (simulationData && Object.keys(simulationData).length > 0) {
                updateMetrics(0);
            }

            // Setup toggle switch listener
            const autoFetchToggle = document.getElementById('autoFetchToggle');
            if (autoFetchToggle) {
                autoFetchToggle.addEventListener('change', (e) => {
                    if (e.target.checked) {
                        startAutoFetch();
                    } else {
                        stopAutoFetch();
                    }
                });

                // Start auto-fetch if toggle is initially checked
                if (autoFetchToggle.checked) {
                    startAutoFetch();
                }
            }

            // Setup manual refresh button
            const manualRefreshBtn = document.getElementById('manualRefresh');
            if (manualRefreshBtn) {
                manualRefreshBtn.addEventListener('click', async () => {
                    const icon = manualRefreshBtn.querySelector('i');
                    if (icon) icon.style.transform = 'rotate(180deg)';
                    await fetchSimulationData();
                    if (icon) icon.style.transform = 'rotate(0deg)';
                });
            }

            // Setup reset zoom button
            const resetZoomBtn = document.getElementById('resetZoom');
            if (resetZoomBtn) {
                resetZoomBtn.addEventListener('click', () => {
                    if (chartInstance) {
                        chartInstance.resetZoom();
                    }
                });
            }

            // Add hover listener for metrics update
            const chartElement = document.getElementById('simulationChart');
            if (chartElement && chartInstance) {
                chartElement.addEventListener('mousemove', (e) => {
                    const points = chartInstance.getElementsAtEventForMode(e, 'nearest', { intersect: true }, false);
                    if (points && points.length) {
                        updateMetrics(points[0].index);
                    }
                });
            }
        } catch (error) {
            console.error('Error initializing application:', error);
        }
    })().catch(error => {
        console.error('Unhandled error:', error);
    });
});

