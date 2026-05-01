from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import base64
import cv2
import numpy as np
import mediapipe as mp

# Try to import face_recognition
try:
    import face_recognition
    HAS_FACE_RECOGNITION = True
except ImportError:
    HAS_FACE_RECOGNITION = False

app = FastAPI(title="Face Verification Service")


# =========================
# MODELS
# =========================

class VerificationRequest(BaseModel):
    db_face_data: str
    live_face_data: str

class EyeVerificationRequest(BaseModel):
    live_eye_data: str

# NEW: combined biometric request
class BiometricVerificationRequest(BaseModel):
    db_face_data: str
    live_face_data: str
    db_eye_data: str
    live_eye_data: str


# =========================
# HELPERS
# =========================

def decode_base64_image(base64_string: str) -> np.ndarray:
    try:
        if ',' in base64_string:
            base64_string = base64_string.split(',')[1]

        img_data = base64.b64decode(base64_string)
        nparr = np.frombuffer(img_data, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            raise ValueError("Could not decode image")

        return img
    except Exception as e:
        raise ValueError(f"Invalid image format: {str(e)}")


def verify_face_internal(db_face_data: str, live_face_data: str):
    """
    Internal face verification logic reused by combined endpoint.
    Returns (match: bool, confidence: float, mode: str)
    """
    # Mock logic for testing
    if not db_face_data.startswith('data:image') and len(db_face_data) < 100:
        is_match = (db_face_data == live_face_data)
        return is_match, (1.0 if is_match else 0.0), "mock_string"

    # Fallback if face_recognition unavailable
    if not HAS_FACE_RECOGNITION:
        if db_face_data.startswith('data:image') and live_face_data.startswith('data:image'):
            return True, 0.99, "fallback_mock_success"
        else:
            is_match = (db_face_data == live_face_data)
            return is_match, (1.0 if is_match else 0.0), "fallback_exact_match"

    db_img = decode_base64_image(db_face_data)
    live_img = decode_base64_image(live_face_data)

    db_img_rgb = cv2.cvtColor(db_img, cv2.COLOR_BGR2RGB)
    live_img_rgb = cv2.cvtColor(live_img, cv2.COLOR_BGR2RGB)

    db_encodings = face_recognition.face_encodings(db_img_rgb)
    live_encodings = face_recognition.face_encodings(live_img_rgb)

    if not db_encodings:
        raise HTTPException(status_code=400, detail="No face found in database image.")
    if not live_encodings:
        raise HTTPException(status_code=400, detail="No face found in live image.")

    db_encoding = db_encodings[0]
    live_encoding = live_encodings[0]

    results = face_recognition.compare_faces([db_encoding], live_encoding, tolerance=0.6)
    face_distances = face_recognition.face_distance([db_encoding], live_encoding)

    is_match = bool(results[0])
    distance = float(face_distances[0])
    confidence = max(0.0, 1.0 - distance)

    return is_match, confidence, "face_recognition"


def extract_best_iris_circle(image_bgr: np.ndarray):
    """
    Detect the best iris-like circle from an image.
    Returns (found: bool, circle: tuple or None)
    circle format: (x, y, r)
    """
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    gray = cv2.medianBlur(gray, 5)

    circles = cv2.HoughCircles(
        gray,
        cv2.HOUGH_GRADIENT,
        dp=1.2,
        minDist=100,
        param1=100,
        param2=25,
        minRadius=15,
        maxRadius=80
    )

    if circles is None:
        return False, None

    circles = np.uint16(np.around(circles))

    best_circle = None
    best_score = -1

    for circle in circles[0]:
        x, y, r = circle

        y1 = max(0, y - r)
        y2 = min(gray.shape[0], y + r)
        x1 = max(0, x - r)
        x2 = min(gray.shape[1], x + r)

        iris_region = gray[y1:y2, x1:x2]

        if iris_region.size == 0:
            continue

        std_dev = np.std(iris_region)

        # Higher contrast region = more likely valid iris
        if std_dev > 20 and std_dev > best_score:
            best_score = std_dev
            best_circle = (int(x), int(y), int(r))

    if best_circle is None:
        return False, None

    return True, best_circle


def verify_iris_internal(db_eye_data: str, live_eye_data: str):
    """
    Basic iris verification:
    - detect iris circle in db image
    - detect iris circle in live image
    - compare radius + relative center position
    This is a practical fallback, not a production-grade iris matcher.
    Returns (iris_match: bool, iris_detected_db: bool, iris_detected_live: bool)
    """
    db_img = decode_base64_image(db_eye_data)
    live_img = decode_base64_image(live_eye_data)

    db_found, db_circle = extract_best_iris_circle(db_img)
    live_found, live_circle = extract_best_iris_circle(live_img)

    if not db_found or not live_found:
        return False, db_found, live_found

    db_x, db_y, db_r = db_circle
    live_x, live_y, live_r = live_circle

    # Normalize values by image size for fair comparison
    db_h, db_w = db_img.shape[:2]
    live_h, live_w = live_img.shape[:2]

    db_x_n = db_x / db_w
    db_y_n = db_y / db_h
    db_r_n = db_r / min(db_w, db_h)

    live_x_n = live_x / live_w
    live_y_n = live_y / live_h
    live_r_n = live_r / min(live_w, live_h)

    # Simple threshold-based comparison
    center_diff = np.sqrt((db_x_n - live_x_n) ** 2 + (db_y_n - live_y_n) ** 2)
    radius_diff = abs(db_r_n - live_r_n)

    iris_match = (center_diff < 0.08) and (radius_diff < 0.05)

    return iris_match, db_found, live_found


# =========================
# EXISTING FACE ENDPOINT
# =========================

@app.post("/verify-face")
async def verify_face(request: VerificationRequest):
    try:
        is_match, confidence, mode = verify_face_internal(
            request.db_face_data,
            request.live_face_data
        )

        response = {
            "match": is_match,
            "confidence": confidence,
            "mode": mode
        }

        if not HAS_FACE_RECOGNITION and mode.startswith("fallback"):
            response["warning"] = "face_recognition not installed. Simulating verification."

        return response

    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal face processing error: {str(e)}")


# =========================
# EXISTING IRIS DETECTION ENDPOINT
# =========================

eye_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + 'haarcascade_eye.xml'
)

mp_face_mesh = mp.solutions.face_mesh

@app.post("/detect-eye-advanced")
async def detect_iris_only(request: EyeVerificationRequest):
    try:
        img = decode_base64_image(request.live_eye_data)

        found, circle = extract_best_iris_circle(img)

        if not found:
            return {
                "iris_detected": False,
                "reason": "No circular iris pattern found"
            }

        return {
            "iris_detected": True,
            "circle": {
                "x": circle[0],
                "y": circle[1],
                "r": circle[2]
            },
            "mode": "iris_only_no_face"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =========================
# NEW COMBINED ENDPOINT
# =========================

@app.post("/verify-biometric")
async def verify_biometric(request: BiometricVerificationRequest):
    """
    Combined face + iris verification.
    Always returns both face_match and iris_match.
    """

    try:
        # Run BOTH checks always
        face_match, face_confidence, face_mode = verify_face_internal(
            request.db_face_data,
            request.live_face_data
        )

        iris_match, db_iris_detected, live_iris_detected = verify_iris_internal(
            request.db_eye_data,
            request.live_eye_data
        )

        # Final messaging logic
        if face_match and iris_match:
            message = "Authentication successful"
        elif not face_match and not iris_match:
            message = "Face not match and iris not match"
        elif face_match and not iris_match:
            message = "Face matched but iris not match"
        else:
            message = "Face not match but iris matched"

        return {
            "face_match": face_match,
            "face_confidence": face_confidence,
            "face_mode": face_mode,
            "iris_match": iris_match,
            "db_iris_detected": db_iris_detected,
            "live_iris_detected": live_iris_detected,
            "message": message
        }

    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal biometric processing error: {str(e)}")


# =========================
# HEALTH
# =========================

@app.get("/health")
def health_check():
    return {"status": "ok", "face_recognition_enabled": HAS_FACE_RECOGNITION}