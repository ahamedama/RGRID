function generateSimulationData() {
    const steps = 100;
    const sunlight = [];
    const batteryVoltage = [4.0];
    const relayState = [];

    // Generate sunlight data
    for (let t = 0; t < steps; t++) {
        sunlight.push(Math.max(0, Math.sin((t * Math.PI) / 50) * 3000));
    }

    // Generate battery and relay data
    for (let t = 1; t < steps; t++) {
        const light = sunlight[t];
        let vbat = batteryVoltage[t - 1];

        if (light > 1000 && vbat > 3.5) {
            relayState.push(1);
            vbat += 0.1;
        } else {
            relayState.push(0);
            vbat -= 0.05;
        }

        vbat = Math.min(Math.max(vbat, 3.2), 4.3);
        batteryVoltage.push(vbat);
    }

    return {
        steps,
        sunlight,
        batteryVoltage,
        relayState,
        timestamp: new Date().toISOString()
    };
}

module.exports = generateSimulationData;