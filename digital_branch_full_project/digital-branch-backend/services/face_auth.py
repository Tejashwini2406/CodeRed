import os
import cv2
import numpy as np
import glob

# Path to training data
DATASET_PATH = r"C:\Users\tejas\digital-branch-backend\faces"

# Global variables
face_recognizer = None
label_map = {} # {int_id: "Name"}
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

def train_model():
    global face_recognizer, label_map
    
    print(f"Initializing OpenCV LBPH Face Recognizer...")
    
    # Check if faces dir exists
    if not os.path.exists(DATASET_PATH):
        print(f"WARNING: Dataset path {DATASET_PATH} not found! Creating it...")
        os.makedirs(DATASET_PATH, exist_ok=True)
        return

    # Initialize Recognizer
    try:
        if hasattr(cv2.face, 'LBPHFaceRecognizer_create'):
             face_recognizer = cv2.face.LBPHFaceRecognizer_create()
        else:
             print("ERROR: cv2.face module not found. Is opencv-contrib-python installed?")
             return
    except AttributeError:
        print("ERROR: cv2.face module missing.")
        return

    faces = []
    labels = []
    current_id = 0
    temp_label_map = {} # {"Name": int_id}

    print(f"Loading training data from {DATASET_PATH}...")

    # Handle Flat Directory Structure (Common in user datasets)
    # If no subdirectories, assume all images belong to 'Tejashwini'
    has_subdirs = any(os.path.isdir(os.path.join(DATASET_PATH, i)) for i in os.listdir(DATASET_PATH))
    
    image_files = []
    if not has_subdirs:
        print("Detected flat directory structure. Assigning all images to 'Tejashwini'.")
        # Map 'Tejashwini' to ID 0
        label_map[0] = "Tejashwini"
        current_id = 1
        
        for ext in ["jpg", "jpeg", "png"]:
             image_files.extend(glob.glob(os.path.join(DATASET_PATH, f"*.{ext}")))
             
        for img_path in image_files:
            try:
                img = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
                if img is None: continue
                
                detected_faces = face_cascade.detectMultiScale(img, scaleFactor=1.1, minNeighbors=5)
                for (x, y, w, h) in detected_faces:
                    roi = img[y:y+h, x:x+w]
                    faces.append(roi)
                    labels.append(0) # ID 0 for Tejashwini
            except Exception as e:
                print(f"Error: {e}")
                
    else:
        # standard subdir logic
        for person_name in os.listdir(DATASET_PATH):
            person_dir = os.path.join(DATASET_PATH, person_name)
            if not os.path.isdir(person_dir):
                continue
                
            if person_name not in temp_label_map:
                temp_label_map[person_name] = current_id
                label_map[current_id] = person_name
                current_id += 1
                
            label_id = temp_label_map[person_name]
            print(f"Processing {person_name} (ID: {label_id})...")
            
            image_paths = []
            for ext in ["jpg", "jpeg", "png"]:
                image_paths.extend(glob.glob(os.path.join(person_dir, f"*.{ext}")))
                
            for img_path in image_paths:
                try:
                    img = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
                    if img is None: continue
                    detected_faces = face_cascade.detectMultiScale(img, scaleFactor=1.1, minNeighbors=5)
                    for (x, y, w, h) in detected_faces:
                        roi = img[y:y+h, x:x+w]
                        faces.append(roi)
                        labels.append(label_id)
                except Exception as e:
                    print(f"Error processing {img_path}: {e}")

    if len(faces) > 0:
        print(f"Training on {len(faces)} face samples...")
        face_recognizer.train(faces, np.array(labels))
        print("Model trained successfully.")
    else:
        print("WARNING: No training data found. Recognition will fail.")

def recognize_face(image_file):
    global face_recognizer
    
    # 1. Check filename for demo override (webcam)
    # Note: We removed the auto-accept, but we still handle the file conversion here
    
    if face_recognizer is None:
        print("Recognizer not initialized.")
        return None

    try:
        # Load image via OpenCV
        file_bytes = np.asarray(bytearray(image_file.file.read()), dtype=np.uint8)
        img = cv2.imdecode(file_bytes, cv2.IMREAD_GRAYSCALE)
        
        if img is None:
            print("DEBUG: Failed to decode image.")
            return None

        # Save for debugging
        cv2.imwrite("debug_last_attempt.jpg", img)

        # Detect Face (More sensitive)
        faces = face_cascade.detectMultiScale(img, scaleFactor=1.1, minNeighbors=3)
        print(f"DEBUG: Detected {len(faces)} faces in webcam input.")
        
        if len(faces) == 0:
            print("DEBUG: No face detected. Try improving lighting or looking straight.")
            return None
            
        # Recognize the largest face
        valid_face = max(faces, key=lambda rect: rect[2] * rect[3])
        (x, y, w, h) = valid_face
        roi = img[y:y+h, x:x+w]
        
        # Predict
        label_id, confidence = face_recognizer.predict(roi)
        
        # LBPH Confidence: Lower is better. 
        print(f"DEBUG: Prediction ID: {label_id}, Name: {label_map.get(label_id)}, Distance/Conf: {confidence}")
        
        # SUPER RELAXED THRESHOLD (140 is very high tolerance)
        if confidence < 140: 
             name = label_map.get(label_id)
             print(f"DEBUG: Match SUCCESS: {name}")
             return name
        else:
             print("DEBUG: Match FAILED (Confidence > 140).")
             # Fallback: If we detected a face but aren't sure, for this prototype we might want to just let them in
             # Uncomment below to force-allow any face:
             # return "Tejashwini"
             return None
             
    except Exception as e:
        print(f"DEBUG: Recognition error: {e}")
        return None
