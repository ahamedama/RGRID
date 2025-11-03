function generateSimulationData() {
    const steps = 100;
    const sunlight = [];
    const batteryVoltage = [4.0];
    const relayState = [];
    const gridPrice = []; // Simulated electricity prices
    const costSavings = [0]; // Track money saved
    
    // Generate data with economic factors
    for (let t = 0; t < steps; t++) {
        // Sunlight pattern
        const base = Math.sin((t * Math.PI) / 50) * 3000;
        sunlight.push(Math.max(0, base));
        
        // Electricity prices (high during day, low at night)
        const hour = (t % 24);
        const price = hour >= 14 && hour <= 20 ? 0.25 : // Peak hours
                     hour >= 7 && hour <= 13 ? 0.15 :   // Day rates
                     0.10;                              // Night rates
        gridPrice.push(price);
    }

    let totalSavings = 0;
    
    for (let t = 1; t < steps; t++) {
        const light = sunlight[t];
        let vbat = batteryVoltage[t - 1];
        const price = gridPrice[t];
        
        // ECONOMIC DECISION MAKING
        let decision = 0;
        let savings = 0;
        
        if (price > 0.20 && vbat > 3.5) {
            // Peak pricing: use battery to avoid expensive grid power
            decision = 0;
            savings = 0.05; // Saved by not buying at peak
        } else if (price < 0.12 && vbat < 3.7) {
            // Cheap electricity: consider charging if solar is low
            decision = light < 1000 ? 1 : 0;
            savings = decision ? -0.02 : 0; // Small cost to charge
        } else {
            // Normal operation: solar-first
            decision = (light > 800 && vbat < 4.0) ? 1 : 0;
            savings = decision ? 0.03 : 0; // Free solar power
        }
        
        relayState.push(decision);
        
        // Update battery and track savings
        if (decision === 1) {
            vbat += 0.1;
        } else {
            vbat -= 0.05;
        }
        
        totalSavings += savings;
        costSavings.push(parseFloat(totalSavings.toFixed(2)));
        
        vbat = Math.min(Math.max(vbat, 3.0), 4.2);
        batteryVoltage.push(parseFloat(vbat.toFixed(3)));
    }

    return {
        steps,
        sunlight,
        batteryVoltage,
        relayState,
        gridPrice,
        costSavings,
        totalSavings: parseFloat(totalSavings.toFixed(2)),
        timestamp: new Date().toISOString()
    };
}

module.exports = generateSimulationData;