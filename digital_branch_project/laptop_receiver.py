import socket
import requests
import json
import time
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

HOST = "0.0.0.0"   # Listen on all interfaces
PORT = 5000        # Socket Port (Pi connects here)
COMMAND_PORT = 6000 # Backend triggers commands here
BACKEND_API = "http://127.0.0.1:8000/iot/update"

print("🚀 Laptop Receiver Started...")
print(f"📡 Socket Server: {HOST}:{PORT}")
print(f"🎮 Command Server: {HOST}:{COMMAND_PORT}")

# Global Active Connection
current_conn = None
conn_lock = threading.Lock()

# --- HTTP COMMAND HANDLER ---
class CommandHandler(BaseHTTPRequestHandler):
    def do_POST(self):
        global current_conn
        if self.path == '/send':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                cmd_json = json.loads(post_data)
                command = cmd_json.get("command", "")
                
                with conn_lock:
                    if current_conn:
                        print(f"📤 Sending Command to Pi: {command}")
                        # Send command with newline delimiter
                        current_conn.sendall((command + "\n").encode())
                        
                        self.send_response(200)
                        self.end_headers()
                        self.wfile.write(b'{"status": "bSent"}')
                    else:
                        print("⚠️ Command failed: No Pi connected")
                        self.send_response(503)
                        self.end_headers()
                        self.wfile.write(b'{"status": "No Pi Connected"}')
            except Exception as e:
                print(f"Error processing command: {e}")
                self.send_response(500)
                self.end_headers()

def start_command_server():
    server = HTTPServer(('0.0.0.0', COMMAND_PORT), CommandHandler)
    server.serve_forever()

# Start HTTP server in background
threading.Thread(target=start_command_server, daemon=True).start()

# --- SOCKET SERVER LOOP ---
sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
sock.bind((HOST, PORT))
sock.listen(1)

print("Waiting for Raspberry Pi connection...")

while True:
    try:
        conn, addr = sock.accept()
        print(f"✅ Connected from {addr}")

        with conn_lock:
            current_conn = conn

        buffer = ""
        try:
            while True:
                data = conn.recv(1024).decode()
                if not data:
                    print("⚠️ Connection closed by Pi")
                    break

                buffer += data

                while "\n" in buffer:
                    line, buffer = buffer.split("\n", 1)
                    print(f"📩 Received: {line}")
                    
                    # Logic to forward to Backend
                    try:
                        # Parse value from JSON or String
                        val = None
                        if line.strip().startswith("{"):
                             msg = json.loads(line)
                             if msg.get("type") == "ultrasonic":
                                 val = float(msg["value"])
                        elif line.startswith("ULTRA:"):
                             val = int(line.split(":")[1])
                        
                        if val is not None:
                            # Forward to main backend
                            # print(f"   -> Forwarding {val}...")
                            requests.post(BACKEND_API, json={"ultrasonic": val}, timeout=0.5)
                            
                    except Exception as e:
                        pass # Squelch forwarding errors to keep console clean
                        
        except Exception:
            pass
        finally:
            with conn_lock:
                current_conn = None
            try:
                conn.close()
            except: pass
                        
    except Exception as e:
        print(f"❌ Server Error: {e}")
