import requests
import json
import time
import random # Simulate sensor data if needed

# Configuration: Replace with your PC's IP address
BACKEND_URL = "http://YOUR_PC_IP_ADDRESS:8000/iot/update" 

def send_sensor_data(distance_value):
    """
    Sends the ultrasonic sensor value to the Digital Branch backend.
    """
    payload = {"ultrasonic": float(distance_value)}
    try:
        response = requests.post(BACKEND_URL, json=payload, timeout=2)
        if response.status_code == 200:
            print(f"Sent: {payload} | Response: {response.json()}")
        else:
            print(f"Failed to send: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"Error sending data: {e}")

# --- INTEGRATION GUIDE ---
# Copy the 'send_sensor_data' function above into your 'pi_json_terminal.py' script.
# Call this function whenever you get a new reading from your ultrasonic sensor.
#
# Example usage in your loop:
#
# while True:
#     distance = get_ultrasonic_reading() # Your existing function
#     print(f"Distance: {distance}")
#     send_sensor_data(distance) # <--- ADD THIS LINE
#     time.sleep(1)
