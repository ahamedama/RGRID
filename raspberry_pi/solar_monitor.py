import time
import board
import busio
import digitalio
import adafruit_tsl2591  # Light sensor
from adafruit_ads1x15.ads1115 import ADS1115  # ADC for battery voltage
from adafruit_ads1x15.analog_in import AnalogIn
from flask import Flask, jsonify
from datetime import datetime

app = Flask(__name__)

# Initialize I2C bus
i2c = busio.I2C(board.SCL, board.SDA)

# Initialize the TSL2591 light sensor
light_sensor = adafruit_tsl2591.TSL2591(i2c)

# Initialize the ADS1115 ADC
adc = ADS1115(i2c)
battery_channel = AnalogIn(adc, 0)  # AIN0 for battery voltage

# Initialize relay
relay = digitalio.DigitalInOut(board.D18)  # GPIO 18
relay.direction = digitalio.Direction.OUTPUT

# Constants
BATTERY_VOLTAGE_DIVIDER_RATIO = 4  # Assuming 4:1 voltage divider
LIGHT_THRESHOLD = 1000  # Lux threshold for charging
BATTERY_MIN_VOLTAGE = 3.2
BATTERY_MAX_VOLTAGE = 4.3
BATTERY_CHARGING_THRESHOLD = 3.5

def read_battery_voltage():
    """Read battery voltage through voltage divider"""
    adc_voltage = battery_channel.voltage
    actual_voltage = adc_voltage * BATTERY_VOLTAGE_DIVIDER_RATIO
    return round(actual_voltage, 2)

def read_light_level():
    """Read light level in lux"""
    try:
        return int(light_sensor.lux)
    except Exception as e:
        print(f"Error reading light sensor: {e}")
        return 0

def control_relay(light_level, battery_voltage):
    """Control relay based on light and battery conditions"""
    if (light_level > LIGHT_THRESHOLD and 
        battery_voltage > BATTERY_CHARGING_THRESHOLD and 
        battery_voltage < BATTERY_MAX_VOLTAGE):
        relay.value = True  # Turn on relay (charging)
        return 1
    else:
        relay.value = False  # Turn off relay (not charging)
        return 0

@app.route('/api/simulation-data')
def get_sensor_data():
    """API endpoint to get current sensor readings"""
    # Read current values
    light_level = read_light_level()
    battery_voltage = read_battery_voltage()
    relay_state = control_relay(light_level, battery_voltage)

    # Create response data
    data = {
        "steps": 1,  # Single current reading
        "sunlight": [light_level],
        "batteryVoltage": [battery_voltage],
        "relayState": [relay_state],
        "timestamp": datetime.now().isoformat()
    }
    
    return jsonify(data)

@app.route('/')
def serve_static():
    return app.send_static_file('index.html')

if __name__ == '__main__':
    # Configure light sensor
    light_sensor.gain = adafruit_tsl2591.GAIN_LOW
    light_sensor.integration_time = adafruit_tsl2591.INTEGRATIONTIME_100MS
    
    # Start the server
    app.run(host='0.0.0.0', port=3000)