import { useEffect, useState } from "react";
import { updateProfile } from "../services/api";

function ProfileModal({ patient, mode = "edit", onClose, onUpdate }) {
  const fallbackName =
    patient?.full_name || patient?.fullname || patient?.name || "Patient";

  const isViewMode = mode === "view";

  const [formData, setFormData] = useState({
    full_name: fallbackName,
    email: patient?.email || "",
    age: patient?.age || "",
    gender: patient?.gender || "Male",
    city: patient?.city || "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setFormData({
      full_name: patient?.full_name || patient?.fullname || patient?.name || "",
      email: patient?.email || "",
      age: patient?.age || "",
      gender: patient?.gender || "Male",
      city: patient?.city || "",
    });
  }, [patient]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const age =
        formData.age === "" || Number.isNaN(Number(formData.age))
          ? ""
          : Number(formData.age);

      const data = await updateProfile({
        email: patient?.email || formData.email,
        ...formData,
        age,
      });

      const updatedPatient = {
        ...(patient || {}),
        ...(data.patient || {}),
        email: patient?.email || formData.email || data.patient?.email || "",
        full_name:
          data.patient?.full_name ||
          data.patient?.fullname ||
          data.patient?.name ||
          formData.full_name ||
          fallbackName,
        fullname:
          data.patient?.full_name ||
          data.patient?.fullname ||
          data.patient?.name ||
          formData.full_name ||
          fallbackName,
        name:
          data.patient?.full_name ||
          data.patient?.fullname ||
          data.patient?.name ||
          formData.full_name ||
          fallbackName,
        age:
          data.patient?.age !== undefined
            ? data.patient.age
            : formData.age,
        gender:
          data.patient?.gender || formData.gender || "Male",
        city: data.patient?.city || formData.city || "",
      };

      setSuccess("Profile updated successfully!");
      onUpdate(updatedPatient);
      setTimeout(onClose, 1500);
    } catch (err) {
      setError(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modalOverlay">
      <div className="profileModal">
        <div className="profileModalHeader">
          <div>
            <span className="eyebrow">Patient Profile</span>
            <h2>Profile Settings</h2>
            <p>Update your personal information for screening records.</p>
          </div>

          <button className="modalCloseBtn" onClick={onClose} type="button">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="profileForm">
          {error && <div className="alert error">{error}</div>}
          {success && <div className="alert success">{success}</div>}

          <div className="fieldGroup">
            <label>Full Name</label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="Enter full name"
              required
              readOnly={mode === "view"}
            />
          </div>

          <div className="fieldGroup">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              readOnly
              className="readonlyInput"
            />
          </div>

          <div className="fieldGroup">
            <label>Age</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              placeholder="Enter age"
              min="1"
              max="120"
              readOnly={mode === "view"}
            />
          </div>

          <div className="fieldGroup">
            <label>Gender</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              disabled={mode === "view"}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="fieldGroup fullInput">
            <label>City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Enter city"
              readOnly={mode === "view"}
            />
          </div>

          <div className="profileActions">
            <button type="button" className="ghostBtn" onClick={onClose}>
              {mode === "view" ? "Close" : "Cancel"}
            </button>

            {mode !== "view" && (
              <button type="submit" className="primarySmall" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfileModal;


