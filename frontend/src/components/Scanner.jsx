import { useRef, useState } from "react";
import { API_URL, predictImage } from "../services/api";
import ResultCard from "./ResultCard";
import AIScanningLoader from "./AIScanningLoader";

function Scanner({ patient, onHistoryUpdate }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const [cameraOn, setCameraOn] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const setSuccess = (text) => {
    setError("");
    setMessage(text);
  };

  const setFail = (text) => {
    setMessage("");
    setError(text);
  };

  const getFullUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `${API_URL}${url}`;
  };

  const chooseFile = (e) => {
    const selected = e.target.files[0];

    if (!selected) {
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setResult(null);
    setMessage("");
    setError("");
  };

  const startCamera = async () => {
    try {
      setError("");
      setMessage("");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraOn(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err) {
      setFail("Camera permission denied or camera not available.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setCameraOn(false);
  };

  const captureImage = () => {
    if (!videoRef.current) {
      return;
    }

    const video = videoRef.current;
    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setFail("Unable to capture image.");
          return;
        }

        const capturedFile = new File([blob], `camera-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });

        setFile(capturedFile);
        setPreview(URL.createObjectURL(blob));
        setResult(null);
        setSuccess("Image captured successfully.");
        stopCamera();
      },
      "image/jpeg",
      0.92
    );
  };

  const analyzeImage = async () => {
    if (!patient?.email) {
      setFail("Please login first.");
      return;
    }

    if (!file) {
      setFail("Please upload or capture an image first.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setResult(null);

    try {
      const data = await predictImage({
        email: patient.email,
        symptoms,
        file,
      });

      setResult(data);

      if (data?.heatmap_url) {
        setSuccess("Analysis completed with Grad-CAM heatmap and saved in patient record.");
      } else {
        setSuccess("Analysis completed and saved. Heatmap was not returned by backend.");
      }

      onHistoryUpdate?.();
    } catch (err) {
      setFail(err.message || "Prediction failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="workArea">
      <div className="scanPanel premiumCard">
        <div className="sectionTitleRow">
          <div>
            <span className="eyebrow">Image Input</span>
            <h2>Skin Image Scanner</h2>
          </div>
          <span className="statusChip mutedChip">Live</span>
        </div>

        <p className="subText">Upload an image or capture directly from camera.</p>

        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert error">{error}</div>}

        <div className="inputChoiceGrid">
          <label className="choiceCard">
            <div className="choiceIcon">📁</div>
            <div>
              <b>Upload Image</b>
              <span>JPG, PNG, WEBP</span>
            </div>
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={chooseFile}
            />
          </label>

          {!cameraOn ? (
            <button className="choiceCard buttonChoice" onClick={startCamera}>
              <div className="choiceIcon">📷</div>
              <div>
                <b>Open Camera</b>
                <span>Live capture</span>
              </div>
            </button>
          ) : (
            <button className="choiceCard buttonChoice dangerChoice" onClick={stopCamera}>
              <div className="choiceIcon">✕</div>
              <div>
                <b>Close Camera</b>
                <span>Stop preview</span>
              </div>
            </button>
          )}
        </div>

        {cameraOn && (
          <div className="cameraBox">
            <video ref={videoRef} autoPlay playsInline muted></video>

            <button className="primaryBtn fullWidth" onClick={captureImage}>
              Capture Image
            </button>
          </div>
        )}

        <div className="previewBox">
          {preview ? (
            <img src={preview} alt="Preview" />
          ) : (
            <div className="placeholder">
              <div className="uploadVisual">+</div>
              <p>No image selected yet</p>
            </div>
          )}
        </div>

        {result?.heatmap_url && (
          <div className="heatmapPreviewBox">
            <div className="heatmapHeader">
              <span className="eyebrow">Explainable AI</span>
              <h3>Grad-CAM Heatmap</h3>
              <p>
                Highlighted area shows where the AI model focused during prediction.
              </p>
            </div>

            <div className="heatmapImageWrap">
              <div>
                <span>Original Image</span>
                <img src={preview || getFullUrl(result.image_url)} alt="Original skin preview" />
              </div>

              <div>
                <span>Grad-CAM Heatmap</span>
                <img src={getFullUrl(result.heatmap_url)} alt="Grad-CAM heatmap" />
              </div>
            </div>
          </div>
        )}

        <textarea
          placeholder="Patient symptoms or notes, for example: itching, dark spot, pain, bleeding"
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
        ></textarea>

        <button className="analyzeBtn" onClick={analyzeImage} disabled={loading}>
          {loading ? "Analyzing with AI..." : "Analyze Image"}
        </button>

        {loading && <AIScanningLoader />}
      </div>

      <ResultCard result={result} loading={loading} />
    </section>
  );
}

export default Scanner;