import cv2
import requests
import time

# Mock GPIO import for Edge Device (e.g., Raspberry Pi)
try:
    import RPi.GPIO as GPIO
    HAS_GPIO = True
except ImportError:
    HAS_GPIO = False
    print("Warning: RPi.GPIO not found. Running in mock hardware mode.")

RELAY_PIN = 18

if HAS_GPIO:
    GPIO.setmode(GPIO.BCM)
    GPIO.setup(RELAY_PIN, GPIO.OUT)
    GPIO.output(RELAY_PIN, GPIO.LOW)

def unlock_door():
    print(">>> SUCCESS: Unlocking turnstile door...")
    if HAS_GPIO:
        GPIO.output(RELAY_PIN, GPIO.HIGH)
        time.sleep(3) # keep door unlocked for 3 seconds
        GPIO.output(RELAY_PIN, GPIO.LOW)
    else:
        # Mock relay logic
        print("[MOCK GPIO] Relay HIGH (Door Unlocked)")
        time.sleep(3)
        print("[MOCK GPIO] Relay LOW (Door Locked)")

def capture_and_verify(api_url):
    cap = cv2.VideoCapture(0)
    print("Starting Edge Camera Node...")
    
    # We will simply capture a frame every 5 seconds for the mock
    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                break
                
            # For demonstration, we simulate an edge trigger (like PIR sensor detecting someone)
            print("Motion detected. Capturing frame...")
            
            _, buffer = cv2.imencode('.jpg', frame)
            import base64
            b64_image = base64.b64encode(buffer).decode('utf-8')
            
            try:
                print("Sending to cloud backend...")
                res = requests.post(f"{api_url}/attendance/mark", json={
                    "image_base64": b64_image,
                    "location_lat": 40.7128, # Edge node coordinates
                    "location_lon": -74.0060
                })
                
                if res.status_code == 200:
                    data = res.json()
                    print(f"Verified: {data.get('emotion')}, Liveness: {data.get('liveness_score')}")
                    unlock_door()
                else:
                    print(f"Access Denied: {res.json().get('detail')}")
            except Exception as e:
                print(f"Cloud connection failed: {e}")
                
            time.sleep(5)
            
    except KeyboardInterrupt:
        print("Stopping Edge Node.")
    finally:
        cap.release()
        if HAS_GPIO:
            GPIO.cleanup()

if __name__ == "__main__":
    # Point this to the EC2 or local backend
    CLOUD_API_URL = "http://localhost:8000"
    capture_and_verify(CLOUD_API_URL)
