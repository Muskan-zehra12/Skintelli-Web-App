import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import HistoryCard from "../components/HistoryCard";
import ConfirmModal from "../components/ConfirmModal";
import HistoryDetailModal from "../components/HistoryDetailModal";
import { deleteHistoryRecord, getHistory } from "../services/api";

function History({ patient }) {
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [recordPendingDelete, setRecordPendingDelete] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const loadHistory = async () => {
    if (!patient?.email) {
      setHistory([]);
      return;
    }

    setHistoryLoading(true);
    setError("");
    setMessage("");

    try {
      const data = await getHistory(patient.email);
      setHistory(Array.isArray(data.history) ? data.history : []);
    } catch (err) {
      setError(err.message || "Unable to load history");
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [patient]);

  const openRecordDetail = (item) => {
    setSelectedRecord(item);
    setError("");
    setMessage("");
  };

  const closeRecordDetail = () => {
    if (deletingId) return;
    setSelectedRecord(null);
  };

  const openDeleteModal = (item) => {
    setRecordPendingDelete(item);
    setError("");
    setMessage("");
  };

  const closeDeleteModal = () => {
    if (deletingId) return;
    setRecordPendingDelete(null);
  };

  const confirmDeleteRecord = async () => {
    if (!recordPendingDelete?.id || !patient?.email) {
      setError("Unable to delete this record.");
      return;
    }

    setDeletingId(recordPendingDelete.id);
    setError("");
    setMessage("");

    try {
      await deleteHistoryRecord(recordPendingDelete.id, patient.email);
      setHistory((prevHistory) =>
        prevHistory.filter((record) => record.id !== recordPendingDelete.id)
      );

      if (selectedRecord?.id === recordPendingDelete.id) {
        setSelectedRecord(null);
      }

      setMessage("Record removed from your history. Backend record is still saved for admin/audit purpose.");
      setRecordPendingDelete(null);
    } catch (err) {
      setError(err.message || "Unable to delete record.");
    } finally {
      setDeletingId(null);
    }
  };

  if (!patient) {
    return (
      <main className="dashboard pageEnter">
        <section className="historySection premiumCard">
          <div className="historyHeader">
            <div>
              <span className="badge">Access Required</span>
              <h2>Patient History</h2>
              <p className="subText">Please login first to view saved prediction history.</p>
            </div>
            <button className="primaryBtn" onClick={() => navigate("/login")}>
              Go to Login
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="dashboard pageEnter">
      <section className="historySection premiumCard">
        <div className="historyHeader">
          <div>
            <span className="badge">Saved Records</span>
            <h2>Patient Prediction History</h2>
            <p className="subText">All visible AI screening records for {patient.full_name}.</p>
          </div>

          <div className="historyActions">
            <button className="ghostBtn" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </button>
            <button className="primarySmall" onClick={loadHistory}>
              Refresh
            </button>
          </div>
        </div>

        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert error">{error}</div>}

        {historyLoading && (
          <div className="loadingLine">
            <span></span>
            Loading history...
          </div>
        )}

        {!historyLoading && history.length === 0 && (
          <div className="historyEmpty">
            <div className="historyEmptyIcon">Records</div>
            <h3>No saved prediction history yet</h3>
            <p>
              Go to dashboard, upload or capture a skin image, and run AI analysis.
              The result will be saved here automatically.
            </p>
            <button className="primaryBtn" onClick={() => navigate("/dashboard")}>
              Start Screening
            </button>
          </div>
        )}

        {history.length > 0 && (
          <div className="historyGrid">
            {history.map((item, index) => (
              <div key={item.id || index}>
                <HistoryCard item={item} onOpen={openRecordDetail} />

                <button
                  type="button"
                  onClick={() => openDeleteModal(item)}
                  className="deleteHistoryBtn"
                >
                  Delete from My History
                </button>

                <p className="deleteNote">
                  This only hides the record from user history. Backend record stays saved.
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        isOpen={!!recordPendingDelete}
        title="Remove this record?"
        message="This record will be hidden from your history, but it will remain saved in backend database for admin/audit purpose."
        confirmText="Delete from My History"
        cancelText="Cancel"
        loading={!!deletingId}
        onConfirm={confirmDeleteRecord}
        onCancel={closeDeleteModal}
      />

      <HistoryDetailModal
        item={selectedRecord}
        onClose={closeRecordDetail}
        onDelete={openDeleteModal}
      />
    </main>
  );
}

export default History;
