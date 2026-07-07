function AIScanningLoader() {
  return (
    <div className="aiScanningBox">
      <div className="scanFrame">
        <div className="scanLine"></div>
        <div className="scanPulse"></div>
      </div>

      <div className="scanText">
        <h3>Analyzing Skin Image...</h3>
        <p>Running AI model and generating prediction report</p>

        <div className="scanSteps">
          <span>Image preprocessing</span>
          <span>AI classification</span>
          <span>Medical explanation</span>
        </div>
      </div>
    </div>
  );
}

export default AIScanningLoader;