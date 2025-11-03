import time
import board
import busio
import adafruit_tsl2591
from adafruit_ads1x15.ads1115 import ADS1115
from adafruit_ads1x15.analog_in import AnalogIn

def test_sensors():
    """Test function to verify sensor connections and readings"""
    try:
        # Initialize I2C bus
        i2c = busio.I2C(board.SCL, board.SDA)
        
        # Test Light Sensor
        print("Testing TSL2591 Light Sensor...")
        try:
            sensor = adafruit_tsl2591.TSL2591(i2c)
            lux = sensor.lux
            print(f"Light level: {lux:.1f} lux")
        except Exception as e:
            print(f"Error with light sensor: {e}")
            
        # Test ADC
        print("\nTesting ADS1115 ADC...")
        try:
            adc = ADS1115(i2c)
            chan = AnalogIn(adc, 0)
            voltage = chan.voltage * 4  # Assuming 4:1 voltage divider
            print(f"Battery voltage: {voltage:.2f}V")
        except Exception as e:
            print(f"Error with ADC: {e}")
            
        # Test Relay
        print("\nTesting Relay...")
        try:
            import digitalio
            relay = digitalio.DigitalInOut(board.D18)
            relay.direction = digitalio.Direction.OUTPUT
            
            print("Turning relay ON for 2 seconds...")
            relay.value = True
            time.sleep(2)
            
            print("Turning relay OFF...")
            relay.value = False
        except Exception as e:
            print(f"Error with relay: {e}")
            
    except Exception as e:
        print(f"General error: {e}")

if __name__ == "__main__":
    test_sensors()