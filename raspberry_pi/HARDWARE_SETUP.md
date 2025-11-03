# Hardware Setup Guide for Raspberry Pi Solar Monitor

## Components Needed:
1. Raspberry Pi (3 or 4)
2. TSL2591 Light Sensor
3. ADS1115 16-bit ADC
4. 5V Relay Module
5. Solar Panel
6. Lithium Battery (3.7V)
7. Battery Protection Circuit
8. Voltage Divider (100kΩ and 33kΩ resistors)
9. Jumper Wires
10. Breadboard

## Wiring Instructions:

### TSL2591 Light Sensor:
- VIN → 3.3V (Pin 1)
- GND → Ground (Pin 6)
- SDA → GPIO2/SDA (Pin 3)
- SCL → GPIO3/SCL (Pin 5)

### ADS1115 ADC:
- VDD → 3.3V (Pin 1)
- GND → Ground (Pin 6)
- SCL → GPIO3/SCL (Pin 5)
- SDA → GPIO2/SDA (Pin 3)
- A0 → Voltage Divider Output
- A1-A3 → Not Used

### Relay Module:
- VCC → 5V (Pin 2)
- GND → Ground (Pin 6)
- IN → GPIO18 (Pin 12)

### Voltage Divider:
- Connect 100kΩ resistor between Battery Positive and ADC Input (A0)
- Connect 33kΩ resistor between ADC Input (A0) and Ground
- This creates a 4:1 voltage divider ratio

## Software Setup:

1. Install required packages:
```bash
sudo apt-get update
sudo apt-get install -y python3-pip
sudo pip3 install adafruit-circuitpython-tsl2591
sudo pip3 install adafruit-circuitpython-ads1x15
sudo pip3 install flask
```

2. Enable I2C Interface:
```bash
sudo raspi-config
# Navigate to Interface Options → I2C → Enable
```

3. Copy the web interface files:
```bash
mkdir -p /home/pi/solar_monitor/static
cp index.html /home/pi/solar_monitor/static/
cp web-sim.js /home/pi/solar_monitor/static/
```

4. Create systemd service for auto-start:
```bash
sudo nano /etc/systemd/system/solar-monitor.service
```

Add the following content:
```ini
[Unit]
Description=Solar Monitor Service
After=network.target

[Service]
ExecStart=/usr/bin/python3 /home/pi/solar_monitor/solar_monitor.py
WorkingDirectory=/home/pi/solar_monitor
User=pi
Restart=always

[Install]
WantedBy=multi-user.default.target
```

Enable and start the service:
```bash
sudo systemctl enable solar-monitor
sudo systemctl start solar-monitor
```

## Safety Notes:

1. Always use a battery protection circuit when working with Lithium batteries
2. Double-check all wiring before powering on
3. Ensure proper ventilation for the Raspberry Pi
4. Monitor battery temperature during charging
5. Use appropriate fuses in the circuit

## Monitoring:

- Access the web interface at: http://[raspberry_pi_ip]:3000
- Monitor system logs: `journalctl -u solar-monitor -f`
- Check sensor readings: `i2cdetect -y 1`

## Calibration:

1. Light Sensor:
   - Adjust LIGHT_THRESHOLD based on your environment
   - Test in different lighting conditions

2. Battery Voltage:
   - Verify voltage readings with a multimeter
   - Adjust BATTERY_VOLTAGE_DIVIDER_RATIO if needed

3. Relay Control:
   - Test relay switching under different conditions
   - Adjust thresholds in the code as needed