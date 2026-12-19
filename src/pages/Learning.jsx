import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { LearningCurve, LearningStage } from '../components/LearningTimeline';

const fetchLearning = async () => {
  const response = await fetch('/learning.json');
  if (!response.ok) throw new Error('Learning data unavailable.');
  return response.json();
};

const Learning = () => {
  const { data, isLoading, error } = useQuery({ queryKey: ['learning'], queryFn: fetchLearning });
  if (isLoading || !data) {
    return <main className="learning-main section-wrap" id="main" tabIndex={-1}>
      <p className="learning-breadcrumb"><Link to="/">HOME</Link><span aria-hidden="true">/</span> LEARNING PATH</p>
      <p className="learning-intro">Loading the learning path…</p>
    </main>;
  }
  if (error) {
    return <main className="learning-main section-wrap" id="main" tabIndex={-1}>
      <p className="learning-breadcrumb"><Link to="/">HOME</Link><span aria-hidden="true">/</span> LEARNING PATH</p>
      <p className="learning-intro">The learning path is unavailable right now.</p>
    </main>;
  }
  return (<main className="learning-main section-wrap" id="main" tabIndex={-1}>
      <p className="learning-breadcrumb"><Link to="/">HOME</Link><span aria-hidden="true">/</span> LEARNING PATH</p>
      <section className="learning-hero" aria-labelledby="learning-title">
        <div className="learning-heading">
          <p className="eyebrow"><span className="status-dot"></span> A FLEXIBLE PLAN · BUILT TO GROW</p>
          <h1 id="learning-title">A learning curve,<br /><span className="serif-accent">built step by step.</span></h1>
          <p className="learning-intro" id="learning-intro">{data.pageIntro}</p>
          <Link className="button button-primary learning-jump" to="/learning/timeline">Explore the timeline <span aria-hidden="true">↓</span></Link>
        </div>
        <aside className="learning-overview glass-card" aria-label="Learning timeline overview">
          <div className="overview-heading"><span>THE LEARNING CURVE</span><span id="stage-count">{String(data.stages.length).padStart(2, '0')} STAGES</span></div>
          <LearningCurve stages={data.stages} />
          <div className="overview-baseline"><span>STARTING POINT</span><strong id="learning-start">{data.startingPoint}</strong></div>
        </aside>
      </section>

      <section className="learning-roadmap" id="timeline" aria-labelledby="timeline-title">
        <div className="learning-section-heading">
          <div><p className="eyebrow">01 / THE ROAD AHEAD</p><h2 id="timeline-title">Learn it.<br /><span className="serif-accent">Try it. Build with it.</span></h2></div>
          <p className="learning-schedule-note" id="schedule-note">{data.scheduleNote}</p>
        </div>
        <ol className="learning-timeline" id="learning-timeline" aria-label="Dated learning milestones">
          {data.stages.map((stage, index) => <LearningStage key={stage.title} stage={stage} index={index} />)}
        </ol>
      </section>

      <aside className="learning-principle glass-card">
        <span className="principle-mark" aria-hidden="true">↗</span>
        <div><p className="eyebrow">A CHECKPOINT, NOT A FINISH LINE</p><h2>Understand it well enough to explain it, repeat it, and build something small with it.</h2></div>
        <Link className="text-link" to="/projects">See the project log <span aria-hidden="true">↗</span></Link>
      </aside>
      
    </main>);
}

export default Learning;
