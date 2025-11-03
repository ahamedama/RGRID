function generateSimulationData() {
    const steps = 100;
    const sunlight = [];
    const batteryVoltage = [4.0];
    const relayState = [];
    const qValues = []; // AI confidence scores
    
    // Generate sunlight with more variability
    for (let t = 0; t < steps; t++) {
        const dayPhase = Math.sin((t * Math.PI) / 50);
        const weatherNoise = Math.sin(t * 0.3) * 1000;
        const randomClouds = Math.random() > 0.8 ? Math.random() * 2000 : 0;
        sunlight.push(Math.max(0, dayPhase * 2500 + weatherNoise - randomClouds));
    }

    // Simple Q-learning inspired logic
    let learningRate = 0.1;
    let exploration = 0.3; // 30% chance to try random action
    
    for (let t = 1; t < steps; t++) {
        const light = sunlight[t];
        let vbat = batteryVoltage[t - 1];
        
        // State representation
        const state = {
            lightLevel: light > 1500 ? 'HIGH' : light > 500 ? 'MED' : 'LOW',
            batteryLevel: vbat > 3.8 ? 'HIGH' : vbat > 3.4 ? 'MED' : 'LOW',
            trend: sunlight[t] > sunlight[t-1] ? 'RISING' : 'FALLING'
        };
        
        let decision;
        let qValue = 0;
        
        // Exploration vs Exploitation
        if (Math.random() < exploration) {
            // Random exploration
            decision = Math.random() > 0.5 ? 1 : 0;
            qValue = 0.3; // Low confidence for random actions
        } else {
            // Learned policy (simple rules that improve over time)
            if (state.lightLevel === 'HIGH' && state.batteryLevel !== 'HIGH') {
                decision = 1;
                qValue = 0.9;
            } else if (state.lightLevel === 'LOW' && state.batteryLevel === 'LOW') {
                decision = 0; // Conserve when both are low
                qValue = 0.7;
            } else if (state.trend === 'RISING' && state.batteryLevel === 'MED') {
                decision = 1; // Sun is rising, good time to charge
                qValue = 0.8;
            } else {
                decision = 0;
                qValue = 0.6;
            }
        }
        
        relayState.push(decision);
        qValues.push(qValue);
        
        // Update battery with learned efficiency
        const chargeEfficiency = 0.85 + (qValue * 0.1); // Better decisions = better efficiency
        if (decision === 1) {
            vbat += 0.12 * chargeEfficiency;
        } else {
            vbat -= 0.05;
        }
        
        vbat = Math.min(Math.max(vbat, 3.0), 4.2);
        batteryVoltage.push(parseFloat(vbat.toFixed(3)));
        
        // Simple learning: reduce exploration as we go
        exploration = Math.max(0.05, exploration * 0.995);
    }

    return {
        steps,
        sunlight,
        batteryVoltage,
        relayState,
        qValues,
        exploration: parseFloat(exploration.toFixed(3)),
        timestamp: new Date().toISOString()
    };
}

module.exports = generateSimulationData;