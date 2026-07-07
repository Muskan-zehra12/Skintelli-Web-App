from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path
from dotenv import load_dotenv
from pydantic import BaseModel
import sqlite3
import shutil
import uuid
import os
import json
import hashlib
import re
from datetime import datetime

from models.final_model.predict import predict_disease

try:
    from google import genai
except Exception:
    genai = None


BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
OUTPUT_DIR = BASE_DIR / "outputs"
HEATMAP_DIR = OUTPUT_DIR / "heatmaps"
DB_PATH = BASE_DIR / "skintelli_web.db"
FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"

UPLOAD_DIR.mkdir(exist_ok=True)
HEATMAP_DIR.mkdir(parents=True, exist_ok=True)

load_dotenv(BASE_DIR / ".env")

app = FastAPI(title="Skintelli API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
    ],
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1):\d+$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")
app.mount("/outputs", StaticFiles(directory=str(OUTPUT_DIR)), name="outputs")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS patients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            age INTEGER,
            gender TEXT,
            email TEXT UNIQUE NOT NULL,
            phone TEXT,
            city TEXT,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_email TEXT NOT NULL,
            image_url TEXT,
            heatmap_url TEXT,
            predicted_class TEXT NOT NULL,
            disease_name TEXT,
            confidence REAL,
            top5_json TEXT,
            ai_explanation_json TEXT,
            symptoms TEXT,
            deleted_by_user INTEGER DEFAULT 0,
            deleted_at TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY(patient_email) REFERENCES patients(email)
        )
    """)

    cur.execute("PRAGMA table_info(predictions)")
    columns = [column["name"] for column in cur.fetchall()]

    if "deleted_by_user" not in columns:
        cur.execute("ALTER TABLE predictions ADD COLUMN deleted_by_user INTEGER DEFAULT 0")

    if "deleted_at" not in columns:
        cur.execute("ALTER TABLE predictions ADD COLUMN deleted_at TEXT")

    conn.commit()
    conn.close()


init_db()


class SignupRequest(BaseModel):
    full_name: str
    age: int | None = None
    gender: str | None = None
    email: str
    phone: str | None = None
    city: str | None = None
    password: str


class LoginRequest(BaseModel):
    # identifier accepts either email or phone number for login.
    identifier: str | None = None
    email: str | None = None
    phone: str | None = None
    password: str


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def get_disease_name(class_name: str) -> str:
    names = {
        "akiec": "Actinic Keratoses",
        "bcc": "Basal Cell Carcinoma",
        "bkl": "Benign Keratosis",
        "df": "Dermatofibroma",
        "mel": "Melanoma",
        "normal": "Normal Skin",
        "nv": "Melanocytic Nevi",
        "vasc": "Vascular Lesion",
    }
    return names.get(class_name, class_name)


def fallback_explanation(predicted_class: str, confidence: float):
    disease_name = get_disease_name(predicted_class)

    info = {
        "normal": {
            "risk_level": "Low",
            "doctor_advice": "No urgent warning from the AI result, but consult a dermatologist if symptoms continue.",
            "explanation": "The AI model predicted normal skin. This means the image does not strongly match the disease classes in the model.",
            "tips": [
                "Keep your skin clean and moisturized.",
                "Use sunscreen when going outside.",
                "Monitor any new or changing marks on your skin.",
                "Consult a dermatologist if you feel pain, itching, bleeding, or rapid changes."
            ],
        },
        "mel": {
            "risk_level": "High",
            "doctor_advice": "Please consult a dermatologist as soon as possible.",
            "explanation": "Melanoma can be a serious skin cancer. AI prediction is not a final diagnosis, but it should be checked by a specialist.",
            "tips": [
                "Do not ignore changes in size, shape, color, or bleeding.",
                "Avoid direct sunlight on the affected area.",
                "Do not apply random creams without medical advice.",
                "Book a dermatologist appointment urgently."
            ],
        },
        "bcc": {
            "risk_level": "Medium to High",
            "doctor_advice": "Please consult a dermatologist for proper examination.",
            "explanation": "Basal Cell Carcinoma is a common type of skin cancer. It usually grows slowly but needs medical care.",
            "tips": [
                "Protect your skin from sun exposure.",
                "Do not scratch or pick the lesion.",
                "Take clear photos to monitor changes.",
                "Visit a dermatologist for confirmation."
            ],
        },
        "akiec": {
            "risk_level": "Medium",
            "doctor_advice": "Consult a dermatologist because some lesions may need treatment.",
            "explanation": "Actinic Keratoses are sun-damage related skin changes. Some may require medical treatment.",
            "tips": [
                "Use sunscreen daily.",
                "Avoid strong sunlight.",
                "Monitor rough or scaly patches.",
                "Get the lesion checked by a dermatologist."
            ],
        },
        "bkl": {
            "risk_level": "Low to Medium",
            "doctor_advice": "Consult a dermatologist if it changes, bleeds, or irritates.",
            "explanation": "Benign Keratosis is usually non-cancerous, but visual confirmation by a doctor is safer.",
            "tips": [
                "Do not scratch the area.",
                "Keep the area clean.",
                "Monitor for changes in color or size.",
                "Seek medical advice if irritation continues."
            ],
        },
        "df": {
            "risk_level": "Low",
            "doctor_advice": "Usually not urgent, but consult a doctor if it is painful or changing.",
            "explanation": "Dermatofibroma is commonly a benign skin growth. A dermatologist can confirm it.",
            "tips": [
                "Avoid scratching.",
                "Do not try to remove it at home.",
                "Monitor size and color.",
                "Consult a doctor if it becomes painful."
            ],
        },
        "nv": {
            "risk_level": "Low to Medium",
            "doctor_advice": "Consult a dermatologist if the mole changes shape, size, or color.",
            "explanation": "Melanocytic Nevi are commonly known as moles. Most are harmless, but changing moles should be checked.",
            "tips": [
                "Follow the ABCDE rule for mole changes.",
                "Avoid excessive sun exposure.",
                "Use sunscreen.",
                "Get medical advice if the mole changes or bleeds."
            ],
        },
        "vasc": {
            "risk_level": "Low to Medium",
            "doctor_advice": "Consult a doctor if it bleeds, grows, or causes discomfort.",
            "explanation": "Vascular lesions are related to blood vessels in the skin. Many are harmless, but some need checking.",
            "tips": [
                "Do not scratch or press hard.",
                "Keep the area clean.",
                "Monitor bleeding or rapid growth.",
                "Consult a dermatologist if symptoms appear."
            ],
        },
    }

    base = info.get(predicted_class, info["normal"])
    return {
        "disease_name": disease_name,
        "risk_level": base["risk_level"],
        "explanation": base["explanation"],
        "tips": base["tips"],
        "doctor_advice": base["doctor_advice"],
        "medical_disclaimer": "This AI result is for educational and screening support only. It is not a medical diagnosis. Please consult a dermatologist."
    }


def clean_json_text(text: str) -> str:
    text = text.strip()

    if text.startswith("```json"):
        text = text.replace("```json", "", 1).strip()
    elif text.startswith("```"):
        text = text.replace("```", "", 1).strip()

    if text.endswith("```"):
        text = text[:-3].strip()

    return text


def generate_ai_explanation(predicted_class: str, confidence: float, symptoms: str = ""):
    fallback = fallback_explanation(predicted_class, confidence)
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key or genai is None:
        fallback["source"] = "fallback"
        return fallback

    disease_name = get_disease_name(predicted_class)

    prompt = f"""
You are helping in an educational skin disease detection project called Skintelli.

AI prediction:
- Class code: {predicted_class}
- Disease name: {disease_name}
- Confidence: {round(confidence * 100, 2)}%
- Patient symptoms: {symptoms if symptoms else "Not provided"}

Write a patient-friendly explanation in simple English.
Do not give a final medical diagnosis.
Do not prescribe medicines.
Encourage dermatologist consultation when needed.

Return ONLY valid JSON with this exact structure:
{{
  "disease_name": "{disease_name}",
  "risk_level": "Low/Medium/High",
  "explanation": "simple explanation for patient",
  "tips": ["tip 1", "tip 2", "tip 3", "tip 4"],
  "doctor_advice": "clear doctor consultation advice",
  "medical_disclaimer": "This AI result is for educational and screening support only. It is not a medical diagnosis. Please consult a dermatologist."
}}
"""

    try:
        client = genai.Client(api_key=api_key)

        last_error = None
        for model_name in ["gemini-2.5-flash", "gemini-2.0-flash"]:
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                )
                text = clean_json_text(response.text)
                data = json.loads(text)

                data.setdefault("disease_name", disease_name)
                data.setdefault("risk_level", fallback["risk_level"])
                data.setdefault("explanation", fallback["explanation"])
                data.setdefault("tips", fallback["tips"])
                data.setdefault("doctor_advice", fallback["doctor_advice"])
                data.setdefault("medical_disclaimer", fallback["medical_disclaimer"])
                data["source"] = "gemini"
                return data

            except Exception as e:
                last_error = str(e)

        fallback["source"] = "fallback"
        fallback["gemini_error"] = last_error
        return fallback

    except Exception as e:
        fallback["source"] = "fallback"
        fallback["gemini_error"] = str(e)
        return fallback


def normalize_phone(phone: str | None) -> str:
    if not phone:
        return ""

    phone = phone.strip()
    phone = re.sub(r"[\s\-()]+", "", phone)

    if phone.startswith("00"):
        phone = "+" + phone[2:]

    return phone


def is_valid_email(email: str) -> bool:
    return bool(re.fullmatch(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$", email))


def is_valid_phone(phone: str) -> bool:
    # Accepts numbers like 03001234567, 923001234567, or +923001234567.
    return bool(re.fullmatch(r"^\+?\d{10,15}$", phone))


def validate_password_strength(password: str) -> None:
    if not password or len(password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters long.")

    if not re.search(r"[A-Z]", password):
        raise HTTPException(status_code=400, detail="Password must include at least one capital letter.")

    if not re.search(r"[a-z]", password):
        raise HTTPException(status_code=400, detail="Password must include at least one small letter.")

    if not re.search(r"\d", password):
        raise HTTPException(status_code=400, detail="Password must include at least one number.")

    if not re.search(r"[^A-Za-z0-9]", password):
        raise HTTPException(status_code=400, detail="Password must include at least one special character, for example @, #, or !.")


def get_patient_by_email(email: str):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM patients WHERE email = ?", (email.lower().strip(),))
    patient = cur.fetchone()
    conn.close()
    return patient


def get_patient_by_phone(phone: str):
    phone = normalize_phone(phone)
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM patients WHERE phone = ?", (phone,))
    patient = cur.fetchone()
    conn.close()
    return patient


def get_patient_by_full_name(full_name: str):
    normalized_name = re.sub(r"\s+", " ", full_name.strip())
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM patients WHERE lower(trim(full_name)) = lower(?)", (normalized_name,))
    patient = cur.fetchone()
    conn.close()
    return patient


def get_patient_by_identifier(identifier: str):
    identifier = re.sub(r"\s+", " ", identifier.strip())

    if "@" in identifier:
        return get_patient_by_email(identifier.lower())

    patient = get_patient_by_phone(identifier)
    if patient:
        return patient

    return get_patient_by_full_name(identifier)


@app.get("/")
def home():
    index_path = FRONTEND_DIST / "index.html"

    if index_path.exists():
        return FileResponse(str(index_path))

    return {
        "message": "Skintelli backend is running",
        "status": "success"
    }


@app.post("/signup")
def signup(data: SignupRequest):
    full_name = data.full_name.strip()
    email = data.email.lower().strip()
    phone = normalize_phone(data.phone)
    city = data.city.strip() if data.city else ""

    if len(full_name) < 2:
        raise HTTPException(status_code=400, detail="Full name must be at least 2 characters.")

    if not email:
        raise HTTPException(status_code=400, detail="Email is required.")

    if not is_valid_email(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    if data.age is None:
        raise HTTPException(status_code=400, detail="Age is required.")

    if data.age < 1 or data.age > 120:
        raise HTTPException(status_code=400, detail="Age must be between 1 and 120.")

    if not phone:
        raise HTTPException(status_code=400, detail="Phone number is required.")

    if not is_valid_phone(phone):
        raise HTTPException(status_code=400, detail="Please enter a valid phone number, for example 03001234567 or +923001234567.")

    validate_password_strength(data.password)

    if get_patient_by_email(email):
        raise HTTPException(status_code=400, detail="Patient already registered with this email. Please login.")

    if get_patient_by_phone(phone):
        raise HTTPException(status_code=400, detail="Patient already registered with this phone number. Please login.")

    conn = get_db()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO patients (
            full_name, age, gender, email, phone, city, password_hash, created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        full_name,
        data.age,
        data.gender,
        email,
        phone,
        city,
        hash_password(data.password),
        datetime.now().isoformat(timespec="seconds")
    ))

    conn.commit()
    conn.close()

    return {
        "message": "Signup successful. Please login to continue.",
        "patient": {
            "full_name": full_name,
            "age": data.age,
            "gender": data.gender,
            "email": email,
            "phone": phone,
            "city": city,
        }
    }


@app.post("/login")
def login(data: LoginRequest):
    identifier = (data.identifier or data.email or data.phone or "").strip()

    if not identifier:
        raise HTTPException(status_code=400, detail="Please enter full name, email, or phone number.")

    if not data.password:
        raise HTTPException(status_code=400, detail="Password is required.")

    patient = get_patient_by_identifier(identifier)

    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found. Please signup first.")

    if patient["password_hash"] != hash_password(data.password):
        raise HTTPException(status_code=401, detail="Invalid password.")

    return {
        "message": "Login successful",
        "patient": {
            "full_name": patient["full_name"],
            "age": patient["age"],
            "gender": patient["gender"],
            "email": patient["email"],
            "phone": patient["phone"],
            "city": patient["city"],
        }
    }


@app.post("/predict")
async def predict_skin_disease(
    email: str = Form(...),
    symptoms: str = Form(""),
    file: UploadFile = File(...),
    with_heatmap: bool = False
):
    email = email.lower().strip()

    patient = get_patient_by_email(email)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found. Please signup or login first.")

    allowed_extensions = [".jpg", ".jpeg", ".png", ".webp"]
    file_extension = Path(file.filename).suffix.lower()

    if file_extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG, and WEBP images are allowed."
        )

    image_name = f"{uuid.uuid4().hex}{file_extension}"
    image_path = UPLOAD_DIR / image_name

    with image_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        result = predict_disease(str(image_path), with_heatmap=with_heatmap)

        predicted_class = result.get("predicted_class")
        confidence = float(result.get("confidence", 0))
        disease_name = get_disease_name(predicted_class)

        image_url = f"/uploads/{image_name}"
        heatmap_url = None

        if result.get("heatmap_path"):
            heatmap_path = Path(result["heatmap_path"]).resolve()

            try:
                relative_heatmap = heatmap_path.relative_to(BASE_DIR)
                heatmap_url = "/" + relative_heatmap.as_posix()
            except ValueError:
                heatmap_name = heatmap_path.name
                fallback_heatmap = HEATMAP_DIR / heatmap_name

                if heatmap_path.exists() and heatmap_path != fallback_heatmap:
                    shutil.copy(str(heatmap_path), str(fallback_heatmap))

                heatmap_url = f"/outputs/heatmaps/{heatmap_name}"

        ai_explanation = generate_ai_explanation(
            predicted_class=predicted_class,
            confidence=confidence,
            symptoms=symptoms
        )

        final_result = {
            **result,
            "disease_name": disease_name,
            "image_url": image_url,
            "heatmap_url": heatmap_url,
            "ai_explanation": ai_explanation,
            "medical_disclaimer": (
                "This AI result is for educational and screening support only. "
                "Please consult a dermatologist for medical diagnosis."
            )
        }

        conn = get_db()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO predictions (
                patient_email, image_url, heatmap_url, predicted_class, disease_name,
                confidence, top5_json, ai_explanation_json, symptoms, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            email,
            image_url,
            heatmap_url,
            predicted_class,
            disease_name,
            confidence,
            json.dumps(result.get("top5", [])),
            json.dumps(ai_explanation),
            symptoms,
            datetime.now().isoformat(timespec="seconds")
        ))

        conn.commit()
        conn.close()

        return final_result

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/history/{email}")
def get_history(email: str):
    email = email.lower().strip()

    patient = get_patient_by_email(email)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    conn = get_db()
    cur = conn.cursor()

    cur.execute("""
        SELECT * FROM predictions
        WHERE patient_email = ?
        AND COALESCE(deleted_by_user, 0) = 0
        ORDER BY id DESC
    """, (email,))

    rows = cur.fetchall()
    conn.close()

    history = []
    for row in rows:
        history.append({
            "id": row["id"],
            "patient_email": row["patient_email"],
            "image_url": row["image_url"],
            "heatmap_url": row["heatmap_url"],
            "predicted_class": row["predicted_class"],
            "disease_name": row["disease_name"],
            "confidence": row["confidence"],
            "top5": json.loads(row["top5_json"]) if row["top5_json"] else [],
            "ai_explanation": json.loads(row["ai_explanation_json"]) if row["ai_explanation_json"] else {},
            "symptoms": row["symptoms"],
            "created_at": row["created_at"],
        })

    return {
        "patient": {
            "full_name": patient["full_name"],
            "email": patient["email"],
        },
        "history": history
    }


@app.delete("/history/{prediction_id}")
def soft_delete_history_record(prediction_id: int, email: str):
    email = email.lower().strip()

    patient = get_patient_by_email(email)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    conn = get_db()
    cur = conn.cursor()

    cur.execute("""
        SELECT * FROM predictions
        WHERE id = ?
    """, (prediction_id,))

    record = cur.fetchone()

    if not record:
        conn.close()
        raise HTTPException(status_code=404, detail="History record not found.")

    if record["patient_email"].lower().strip() != email:
        conn.close()
        raise HTTPException(status_code=403, detail="You can delete only your own record.")

    cur.execute("""
        UPDATE predictions
        SET deleted_by_user = 1,
            deleted_at = ?
        WHERE id = ?
    """, (
        datetime.now().isoformat(timespec="seconds"),
        prediction_id
    ))

    conn.commit()
    conn.close()

    return {
        "message": "Record deleted from user history successfully.",
        "note": "Record is still saved in backend database for admin/audit purpose.",
        "prediction_id": prediction_id
    }

@app.get("/{full_path:path}")
def serve_frontend(full_path: str):
    """
    Production local deployment support:
    After running npm run build in the frontend folder, this backend serves
    the React app from frontend/dist so only one server is needed for demo.
    """
    if full_path.startswith(("uploads/", "outputs/")):
        raise HTTPException(status_code=404, detail="File not found.")

    if not FRONTEND_DIST.exists():
        raise HTTPException(status_code=404, detail="Frontend build not found. Run npm run build inside frontend folder.")

    requested_file = FRONTEND_DIST / full_path

    if requested_file.exists() and requested_file.is_file():
        return FileResponse(str(requested_file))

    index_path = FRONTEND_DIST / "index.html"

    if index_path.exists():
        return FileResponse(str(index_path))

    raise HTTPException(status_code=404, detail="Frontend index.html not found.")

