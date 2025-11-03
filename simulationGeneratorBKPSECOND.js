function generateSimulationData() {
    const steps = 100;
    const sunlight = [];
    const batteryVoltage = [4.0];
    const relayState = [];
    const predictions = []; // AI predictions
    
    // Generate weather forecast (known in advance for simulation)
    const forecast = [];
    for (let t = 0; t < steps; t++) {
        // Simulate weather patterns: 0=stormy, 1=cloudy, 2=sunny
        const weather = t < 20 ? 2 : // Morning sun
                       t < 40 ? 0 : // Mid-day storm
                       t < 70 ? 1 : // Afternoon clouds
                       2;           // Evening sun
        forecast.push(weather);
    }

    // Generate actual sunlight (with randomness)
    for (let t = 0; t < steps; t++) {
        const base = Math.sin((t * Math.PI) / 50) * 3000;
        const weatherEffect = forecast[t] === 0 ? 0.2 : 
                            forecast[t] === 1 ? 0.6 : 1.0;
        const noise = (Math.random() - 0.5) * 500;
        sunlight.push(Math.max(0, base * weatherEffect + noise));
    }

    // Predictive AI logic
    for (let t = 1; t < steps; t++) {
        const light = sunlight[t];
        let vbat = batteryVoltage[t - 1];
        
        // Look ahead 10 steps in forecast
        const futureSun = forecast.slice(t, t + 10).reduce((sum, w) => 
            sum + (w === 2 ? 1 : w === 1 ? 0.5 : 0), 0);
        
        let decision = 0;
        let prediction = "HOLD";
        
        // PREDICTIVE RULES
        if (vbat < 3.3) {
            // CRITICAL: Charge immediately regardless of forecast
            decision = light > 100 ? 1 : 0;
            prediction = "CRITICAL";
        } else if (futureSun < 3 && vbat < 3.8) {
            // CONSERVE: Poor forecast, save energy
            decision = light > 1500 ? 1 : 0;
            prediction = "CONSERVE";
        } else if (futureSun > 6 && vbat > 3.5) {
            // AGGRESSIVE: Good forecast, use battery freely
            decision = 0;
            prediction = "AGGRESSIVE";
        } else {
            // BALANCED: Normal operation
            decision = (light > 800 && vbat < 4.0) ? 1 : 0;
            prediction = "BALANCED";
        }
        
        relayState.push(decision);
        predictions.push(prediction);
        
        // Update battery
        if (decision === 1) {
            vbat += 0.1 * (light / 2000); // Charge rate depends on sunlight
        } else {
            vbat -= 0.04 + (vbat > 3.8 ? 0.03 : 0); // More drain when battery full
        }
        
        vbat = Math.min(Math.max(vbat, 3.0), 4.2);
        batteryVoltage.push(parseFloat(vbat.toFixed(3)));
    }

    return {
        steps,
        sunlight,
        batteryVoltage,
        relayState,
        predictions,
        timestamp: new Date().toISOString()
    };
}

module.exports = generateSimulationData;