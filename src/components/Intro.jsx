const Intro = () => {
  return <div className="intro-screen" aria-hidden="true">
    <div className="intro-noise" />
    <div className="intro-content"><div className="intro-stack">
      <span className="fx-fold intro-name" aria-label="Sidhu">{[...'SIDHU'].map((letter, index) => <b key={index} style={{ '--i': index }}>{letter}</b>)}</span>
      <div className="intro-progress">
        <div className="intro-progress-meta"><span className="intro-progress-label">LOADING SIGNATURE</span><output className="intro-percent" id="intro-percent" htmlFor="intro-progress-track">000%</output></div>
        <div className="intro-progress-track" id="intro-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span className="intro-progress-fill" /><span className="intro-progress-scan" /><span className="intro-progress-glow" /></div>
        <div className="intro-progress-foot"><span className="intro-progress-bytes"><b>0x00</b><span className="intro-progress-dash">──</span><b>0x5A</b></span><span className="intro-progress-status" id="intro-progress-status">INITIALISING</span></div>
      </div>
    </div></div>
  </div>;
}

export default Intro;
