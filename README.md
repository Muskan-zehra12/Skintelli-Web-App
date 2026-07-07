# Skintelli – AI Skin Disease Screening Web App

Skintelli is an AI-based skin disease screening web application developed as a Final Year Project. The system allows patients to upload or capture a skin image, receive an AI-based skin disease prediction, view Grad-CAM heatmap explainability, and save prediction history.

This repository is shared for academic and demonstration purposes.

---

## Project Overview

Skintelli helps users perform an AI-assisted skin image screening process. The system takes a skin image as input and predicts one of the supported skin disease classes using a trained YOLO classification model. It also provides a Grad-CAM heatmap to show the area where the model focused during prediction.

The application is designed as a web application with a local desktop launcher for easy final demonstration.

---

## Project Type

Skintelli is a web application with a desktop launcher.

- The user interface runs in a browser.
- The backend runs locally using FastAPI.
- The desktop icon is used only to start the local server and open the app easily.
- Technically, this is a web app, but it can be launched like a desktop app for demo convenience.

---

## Main Features

- Patient signup
- Patient login
- Email or phone-based login support
- Password validation
- Skin image upload
- Live camera image capture
- AI-based skin disease prediction
- Confidence score display
- Top prediction results
- Grad-CAM heatmap visualization
- Patient-friendly explanation
- Safety tips and dermatologist advice
- Prediction history
- Delete history record from user view
- Local SQLite database
- Local production launcher for final demo

---

## Supported Disease Classes

The model supports 8 classes:

| Class Code | Disease Name |
|---|---|
| akiec | Actinic Keratoses |
| bcc | Basal Cell Carcinoma |
| bkl | Benign Keratosis |
| df | Dermatofibroma |
| mel | Melanoma |
| nv | Melanocytic Nevi |
| vasc | Vascular Lesion |
| normal | Normal Skin |

---

## Technology Stack

### Frontend

- React
- Vite
- CSS
- React Router

### Backend

- Python
- FastAPI
- Uvicorn
- SQLite
- Pydantic

### AI / Machine Learning

- YOLO classification model
- Grad-CAM explainability
- Image preprocessing and prediction pipeline

### External API

- Gemini API for patient-friendly explanation when internet is available
- Local fallback explanation when Gemini API is not available

---

## System Workflow

```text
Patient Signup/Login
        ↓
Upload or Capture Skin Image
        ↓
Backend Receives Image
        ↓
YOLO Model Predicts Disease Class
        ↓
Grad-CAM Heatmap is Generated
        ↓
Explanation and Tips are Generated
        ↓
Result is Saved in SQLite Database
        ↓
Patient Can View History
```

---

## Folder Structure

```text
Skintelli-Web-App-Multipage/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── models/
│   │   └── final_model/
│   │       ├── predict.py
│   │       └── best.pt
│   ├── uploads/
│   ├── outputs/
│   └── skintelli_web.db
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── 00-STOP-ALL-SKINTELLI.bat
├── 01-START-SKINTELLI-FINAL-VISIBLE.bat
├── 02-INSTALL-SKINTELLI-FINAL-DESKTOP-ICON.bat
├── skintelli.ico
└── README.md
```

---

## Important Public Repository Note

This repository is public for academic demonstration. For security, privacy, and file size reasons, some local files are not included.

The following files and folders should not be uploaded publicly:

```text
.env
backend/venv/
frontend/node_modules/
frontend/dist/
backend/skintelli_web.db
backend/uploads/
backend/outputs/
__pycache__/
*.pyc
```

If the trained model file is too large, it may also be excluded from the public repository.

```text
backend/models/final_model/best.pt
```

To run the complete project, place the trained model file manually in the required model folder.

---

## API Key Notice

This project supports Gemini API for AI-generated patient-friendly explanations.

The API key is not included in this repository.

To enable Gemini explanation, create a `.env` file inside the `backend` folder:

```env
GEMINI_API_KEY=your_api_key_here
```

If Gemini API key is not available or internet is not connected, the system still provides local fallback explanation and patient safety guidance.

---

## Offline Behavior

The application can run locally without internet for:

- User interface
- Login and signup
- Image upload
- YOLO prediction
- Grad-CAM heatmap
- SQLite history/database
- Local fallback explanation and safety tips

Gemini API explanation requires internet. If internet is unavailable, Gemini explanation will not work, but the application will still continue using fallback guidance.

---

## How to Run the Project Locally

### 1. Backend Setup

Go to the backend folder:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment:

```bash
venv\Scripts\activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Run the backend server:

```bash
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Backend will run on:

```text
http://127.0.0.1:8000
```

---

### 2. Frontend Setup

Go to the frontend folder:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Run frontend development server:

```bash
npm run dev
```

Frontend will run on:

```text
http://127.0.0.1:5173
```

---

## Local Production Demo Launcher

For final demo, the project includes launcher files.

### Install Desktop Icon

Run this file once:

```text
02-INSTALL-SKINTELLI-FINAL-DESKTOP-ICON.bat
```

It creates a desktop shortcut:

```text
Skintelli FINAL
```

### Start Final Demo

Double-click the desktop icon:

```text
Skintelli FINAL
```

A black server window will open. Keep this window open during the presentation.

If this black window is closed, the backend server will stop and the login may show:

```text
Failed to fetch
```

The app will open on:

```text
http://127.0.0.1:8000/login
```

---

## How to Stop the Server

To stop old running servers, run:

```text
00-STOP-ALL-SKINTELLI.bat
```

This stops Skintelli services running on local ports.

---

## Model Information

The system uses a trained YOLO classification model for skin disease prediction.

Expected model path:

```text
backend/models/final_model/best.pt
```

If the model file is not included in the repository, manually place it in the required folder before running prediction.

---

## Grad-CAM Explainability

Grad-CAM is used to show the area where the AI model focused during prediction. This helps make the prediction more understandable and transparent.

The heatmap is generated locally and displayed with the prediction result.

---

## Database

The project uses SQLite as a local database.

Database file:

```text
backend/skintelli_web.db
```

This file is generated locally and should not be uploaded publicly because it may contain user or patient records.

---

## Security Notes

Do not upload:

- API keys
- `.env` file
- Patient data
- SQLite database
- Uploaded images
- Generated heatmaps
- Virtual environment
- Node modules

Recommended `.gitignore` entries:

```gitignore
.env
venv/
backend/venv/
node_modules/
frontend/node_modules/
frontend/dist/
backend/skintelli_web.db
backend/uploads/
backend/outputs/
__pycache__/
*.pyc
```

---

## Medical Disclaimer

Skintelli is developed for educational and screening support purposes only. It is not a final medical diagnosis system.

The AI prediction and explanation should not be used as a replacement for professional medical advice. Users should consult a qualified dermatologist for proper diagnosis and treatment.

---

## Project Status

Final Year Project demo version.

---

## Developer Note

This project was created as an academic FYP to demonstrate AI-based skin disease screening, explainable AI using Grad-CAM, and patient-friendly result explanation through a web-based interface.
