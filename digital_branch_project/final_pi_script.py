import serial
import json
import socket
import threading
from datetime import datetime

# ---------------- CONFIG ----------------
SERIAL_PORT = "/dev/ttyACM0"

BAUD = 115200

LAPTOP_IP = "10.100.18.84"   # ?? CHANGE to your laptop IP
PORT = 5000
# ----------------------------------------

# Serial setup
try:
    ser = serial.Serial(SERIAL_PORT, BAUD, timeout=1)
except Exception as e:
    print(f"Error opening serial: {e}")
    exit(1)

# Socket setup
while True:
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.connect((LAPTOP_IP, PORT))
        print("Connected to Laptop over Wi-Fi")
        break
    except:
        import time
        time.sleep(2)
        print("Retrying connection...")


# --- ADDED: LISTENER THREAD ---
def listen_for_commands():
    while True:
        try:
            data = sock.recv(1024).decode()
            if not data: break # Connection closed
            
            if "OPEN" in data:
                print(" -> SERVO OPEN CMD RECEIVED")
                ser.write(b"SERVO:OPEN\n") 
        except:
            break

t = threading.Thread(target=listen_for_commands, daemon=True)
t.start()
# ------------------------------


def emit(event_type, value):
    data = {
        "ts": datetime.utcnow().isoformat() + "Z",
        "type": event_type,
        "value": value
    }
    msg = json.dumps(data)

    # Print on Pi terminal
    print(msg, flush=True)

    # Send to laptop
    try:
        sock.sendall((msg + "\n").encode())
    except:
        pass

while True:
    try:
        line = ser.readline().decode(errors='ignore').strip()

        if not line:
            continue

        if line.startswith("PIR:"):
            # emit("pir", int(line.split(":")[1]))
            pass

        elif line.startswith("ULTRA:"):
            emit("ultrasonic", float(line.split(":")[1]))

        elif line.startswith("SERVO:"):
            emit("servo", line)

        else:
            emit("raw", line)
    except:
        pass
