export const LearningCurve = ({ stages }) => {
  const points = stages.map((_, index) => {
    const progress = index / Math.max(stages.length - 1, 1);
    return { x: 34 + 652 * progress, y: 232 - 176 * progress ** 1.32 };
  });
  if (!points.length) return null;
  let path = `M ${points[0].x} ${points[0].y}`;
  points.slice(1).forEach((end, index) => {
    const start = points[index], distance = end.x - start.x;
    path += ` C ${start.x + distance * .42} ${start.y}, ${end.x - distance * .42} ${end.y}, ${end.x} ${end.y}`;
  });
  return <svg className="learning-curve" id="learning-curve" viewBox="0 0 720 280" role="img" aria-label="A rising curve connecting the learning stages">
    <defs><linearGradient id="curve-stroke" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stopColor="#b84925" /><stop offset="100%" stopColor="#ffb778" /></linearGradient></defs>
    {[48, 98, 148, 198, 238].map(y => <line key={y} x1="24" y1={y} x2="696" y2={y} className="curve-gridline" />)}
    <path d={`${path} L 686 248 L 34 248 Z`} className="curve-fill" /><path d={path} className="curve-glow" /><path d={path} className="curve-line" />
    {points.map((point, index) => <g key={index} className="curve-node"><circle cx={point.x} cy={point.y} r="9" className="curve-node-ring" /><circle cx={point.x} cy={point.y} r="3.5" className="curve-node-core" /><text x={point.x} y="272" className="curve-node-number" textAnchor="middle">{String(index + 1).padStart(2, '0')}</text></g>)}
  </svg>;
}

export const LearningStage = ({ stage, index }) => {
  const number = String(index + 1).padStart(2, '0');
  const date = new Date(`${stage.date}T00:00:00Z`);
  const label = Number.isNaN(date.getTime()) ? 'Date to set' : new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
  return <li className="learning-timeline-item" style={{ '--stage-order': index }}>
    <div className="learning-date-column"><time className="learning-date" dateTime={stage.date}>{label}</time><span className="learning-phase-label">STAGE {number}</span></div>
    <span className="learning-timeline-node" aria-hidden="true" />
    <article className="learning-stage-card glass-card"><div className="learning-stage-top"><span className="learning-stage-status">{stage.status}</span><span className="learning-stage-serial">LC / {number}</span></div><h3>{stage.title}</h3><p className="learning-stage-summary">{stage.summary}</p>
      <div className="learning-stage-details"><div className="learning-focus"><span className="learning-detail-label">FOCUS</span><ul>{stage.focus.map(topic => <li key={topic}>{topic}</li>)}</ul></div><div className="learning-checkpoint"><span className="learning-detail-label">CHECKPOINT</span><p>{stage.checkpoint}</p></div></div>
    </article>
  </li>;
}
