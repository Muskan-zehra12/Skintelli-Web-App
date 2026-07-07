function SplashScreen() {
  return (
    <div className="startupScreen">
      <div className="startupGrid"></div>

      <div className="startupOrb orbOne"></div>
      <div className="startupOrb orbTwo"></div>
      <div className="startupOrb orbThree"></div>

      <div className="startupScannerWrap">
        <div className="startupScanner">
          <div className="scannerRing ringOne"></div>
          <div className="scannerRing ringTwo"></div>
          <div className="scannerRing ringThree"></div>

          <div className="skinPreviewCard">
            <div className="skinPreviewHeader">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="skinPreviewBody">
              <div className="lesionCircle"></div>
              <div className="startupScanLine"></div>

              <div className="scanCorner topLeft"></div>
              <div className="scanCorner topRight"></div>
              <div className="scanCorner bottomLeft"></div>
              <div className="scanCorner bottomRight"></div>
            </div>
          </div>
        </div>

        <div className="startupText">
          <div className="startupLogoMark">
            <span>S</span>
          </div>

          <h1>Skintelli</h1>
          <p>Initializing AI Skin Screening Engine</p>

          <div className="startupSteps">
            <span>Loading Model</span>
            <span>Preparing Scanner</span>
            <span>Securing Patient Session</span>
          </div>

          <div className="startupProgress">
            <div></div>
          </div>

          <small>
            AI Powered Medical Screening
            <b></b>
            <b></b>
            <b></b>
          </small>
        </div>
      </div>
    </div>
  );
}

export default SplashScreen;
