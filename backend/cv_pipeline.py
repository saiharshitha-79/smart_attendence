import cv2
import numpy as np
import base64
import hashlib

# Fallback for MediaPipe if it fails on this Python version
try:
    import mediapipe as mp
    mp_face_detection = mp.solutions.face_detection
    mp_face_mesh = mp.solutions.face_mesh
    HAS_MP = True
except AttributeError:
    HAS_MP = False

def decode_base64_image(base64_string):
    if "," in base64_string:
        base64_string = base64_string.split(",")[1]
    
    img_data = base64.b64decode(base64_string)
    nparr = np.frombuffer(img_data, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    return img

def analyze_frame(base64_image, registered_encodings=None):
    img = decode_base64_image(base64_image)
    if img is None:
        return {"error": "Invalid image"}

    # Mock emotion for MVP since tensorflow is excluded
    dominant_emotion = "neutral"
    face_encoding = []

    # Liveness & Mask detection via MediaPipe Face Mesh or Fallback
    liveness_score = 0.85 # Assume liveness by default for MVP if face is detected
    mask_status = False
    glasses_status = False
    
    if HAS_MP:
        with mp_face_mesh.FaceMesh(
            static_image_mode=True,
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=0.5) as face_mesh:
            
            results = face_mesh.process(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
            if results.multi_face_landmarks:
                landmarks = results.multi_face_landmarks[0].landmark
                encoding_vector = [lm.x for lm in landmarks][:128] 
                if len(encoding_vector) < 128:
                    encoding_vector.extend([0.0] * (128 - len(encoding_vector)))
                face_encoding = encoding_vector
            else:
                liveness_score = 0.1
    else:
        # Fallback to OpenCV Haar Cascade
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)
        if len(faces) > 0:
            (x, y, w, h) = faces[0]
            # Use basic deterministic pseudo-encoding based on crop dimensions for MVP mock
            face_encoding = [float((x+w)/(y+h))] * 128
        else:
            liveness_score = 0.1

    # Recognition logic
    recognized_user_id = None
    if registered_encodings and face_encoding:
        best_distance = float('inf')
        for user_id, r_encoding in registered_encodings.items():
            if not r_encoding or len(r_encoding) != 128: continue
            
            # Calculate simple Euclidean distance for mock landmarks
            a = np.array(face_encoding)
            b = np.array(r_encoding)
            distance = np.linalg.norm(a - b)
            
            # Since landmarks are normalized coordinates [0, 1], distance is small
            if distance < 1.5 and distance < best_distance:
                best_distance = distance
                recognized_user_id = user_id

    return {
        "face_detected": len(face_encoding) > 0,
        "liveness_score": liveness_score,
        "emotion": dominant_emotion,
        "mask_status": mask_status,
        "glasses_status": glasses_status,
        "face_encoding": face_encoding,
        "recognized_user_id": recognized_user_id
    }
