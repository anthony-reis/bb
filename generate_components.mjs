import fs from 'fs';
import path from 'path';

const files = {
  // 1. App.jsx
  'src/App.jsx': `import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useStudyData } from './hooks/useStudyData';
import Header from './components/Layout/Header';
import NavTabs from './components/Layout/NavTabs';
import HomePage from './components/Home/HomePage';
import DisciplinesPage from './components/Disciplines/DisciplinesPage';
import QuestionsPage from './components/Questions/QuestionsPage';
import CyclePage from './components/Cycle/CyclePage';
import EditalPage from './components/Edital/EditalPage';

export default function App() {
  const studyData = useStudyData();

  if (studyData.loading) {
    return <div className="loading">Carregando dados...</div>;
  }

  return (
    <BrowserRouter>
      <div className="app-container">
        <Header 
          streak={studyData.streak} 
          level={studyData.profile?.level || 1}
          xpCur={studyData.profile?.xp || 0}
          xpNext={((studyData.profile?.level || 1) * 200)}
        />
        <NavTabs />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage data={studyData} />} />
            <Route path="/disciplinas" element={<DisciplinesPage data={studyData} />} />
            <Route path="/questoes" element={<QuestionsPage data={studyData} />} />
            <Route path="/ciclo" element={<CyclePage data={studyData} />} />
            <Route path="/edital" element={<EditalPage data={studyData} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
`,

  // 2. HomePage.jsx
  'src/components/Home/HomePage.jsx': `import StatsCards from './StatsCards';
import ContinueCard from './ContinueCard';
import ActivityHeatmap from './ActivityHeatmap';
import EvolutionChart from './EvolutionChart';
import DisciplineProgress from './DisciplineProgress';
import Achievements from './Achievements';
import './HomePage.css';

export default function HomePage({ data }) {
  const { todayQuestions, todayMinutes, profile, studySessions, getWeeklyAccuracy, disciplineStats, achievements } = data;
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  
  return (
    <div className="home-page">
      <header className="home-header">
        <p className="home-date">{today}</p>
        <h1 className="home-title">Bora evoluir hoje.</h1>
        <p className="home-subtitle">Meta diária: {profile?.daily_questions_goal - todayQuestions > 0 ? profile?.daily_questions_goal - todayQuestions : 0} questões e {profile?.daily_minutes_goal - todayMinutes > 0 ? profile?.daily_minutes_goal - todayMinutes : 0} minutos restantes.</p>
      </header>

      <StatsCards data={data} />
      <ContinueCard data={data} />
      
      <div className="home-charts-grid">
        <ActivityHeatmap sessions={studySessions} />
        <EvolutionChart weeklyData={getWeeklyAccuracy()} />
      </div>

      <DisciplineProgress disciplines={disciplineStats} />
      <Achievements achievements={achievements} />
      
      <button className="fab-button" onClick={() => alert('Log modal placeholder')}>+</button>
    </div>
  );
}
`,
  'src/components/Home/HomePage.css': `
.home-page { padding: 20px; max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }
.home-header { margin-bottom: 8px; }
.home-date { color: var(--muted); font-size: 14px; text-transform: capitalize; margin-bottom: 4px; }
.home-title { font-family: 'Space Grotesk', sans-serif; font-size: 32px; font-weight: 700; color: var(--text); margin-bottom: 4px; }
.home-subtitle { color: var(--muted); font-size: 15px; }
.home-charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
@media (max-width: 768px) { .home-charts-grid { grid-template-columns: 1fr; } }
.fab-button { position: fixed; bottom: 24px; right: 24px; width: 64px; height: 64px; border-radius: 50%; background: var(--primary); color: white; font-size: 32px; border: none; cursor: pointer; box-shadow: 0 4px 12px rgba(47, 125, 91, 0.3); display: flex; align-items: center; justify-content: center; z-index: 100; transition: transform 0.2s; }
.fab-button:hover { transform: scale(1.05); }
`,

  // 3. Fix Disciplines
  'src/components/Disciplines/DisciplinesPage.jsx': `import { useState } from 'react';
import DisciplineDetail from './DisciplineDetail';
import LessonList from './LessonList';
import TopicStats from './TopicStats';
import './DisciplinesPage.css';

export default function DisciplinesPage({ data }) {
  const { disciplineStats } = data;
  const [selectedId, setSelectedId] = useState(disciplineStats[0]?.id);
  const selected = disciplineStats.find(d => d.id === selectedId) || disciplineStats[0];

  if (!selected) return null;

  return (
    <div className="disciplines-page">
      <h1 className="page-title">Disciplinas</h1>
      <div className="chip-bar">
        <div className="chip-bar-scroll">
          {disciplineStats.map(d => (
            <button key={d.id} className={\`chip \${d.id === selectedId ? 'chip--active' : ''}\`} onClick={() => setSelectedId(d.id)}>
              <span className="chip-abbr">{d.abbreviation}</span>
              {d.name}
            </button>
          ))}
        </div>
      </div>
      <DisciplineDetail discipline={selected} />
      <div className="disciplines-columns">
        <LessonList lessons={selected.lessons} updateStatus={data.updateLessonStatus} />
        <TopicStats topics={selected.questionTopics} logs={selected.questionLogs} />
      </div>
    </div>
  );
}`,
  'src/components/Disciplines/DisciplineDetail.jsx': `export default function DisciplineDetail({ discipline }) {
  return (
    <div className="card discipline-detail">
      <div className="discipline-detail-header">
        <div className="discipline-badge">{discipline.abbreviation}</div>
        <div>
          <h2>{discipline.name}</h2>
          <p>Peso: {discipline.weight}</p>
        </div>
      </div>
      <div className="discipline-stats-row">
        <div>Progresso: {discipline.progress}%</div>
        <div>Acerto: {discipline.accuracy}% (Meta: {discipline.accuracy_goal * 100}%)</div>
      </div>
    </div>
  );
}`,
  'src/components/Disciplines/LessonList.jsx': `export default function LessonList({ lessons, updateStatus }) {
  return (
    <div className="card">
      <h3>Aulas em PDF</h3>
      <p className="subtitle">Estratégia · ordem por prioridade</p>
      <div className="lesson-list">
        {lessons.map(l => (
          <div key={l.id} className="lesson-item">
            <span className={\`status-dot status-\${l.status}\`}></span>
            <span className="lesson-title">{l.title}</span>
            <select value={l.status} onChange={(e) => updateStatus(l.id, e.target.value)}>
              <option value="pendente">Pendente</option>
              <option value="estudando">Estudando</option>
              <option value="revisao">Revisão</option>
              <option value="concluido">Concluído</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}`,
  'src/components/Disciplines/TopicStats.jsx': `export default function TopicStats({ topics, logs }) {
  return (
    <div className="card">
      <h3>Questões por tópico</h3>
      <p className="subtitle">cadernos no TEC Concursos</p>
      <div className="topic-list">
        {topics.map(t => {
          const topicLogs = logs.filter(l => l.question_topic_id === t.id);
          const total = topicLogs.reduce((s, l) => s + l.total_questions, 0);
          const correct = topicLogs.reduce((s, l) => s + l.correct_questions, 0);
          const acc = total > 0 ? Math.round((correct/total)*100) : 0;
          return (
            <div key={t.id} className="topic-item">
              <div className="topic-header">
                <span>{t.topic_name}</span>
                <span>{acc}%</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{width: \`\${acc}%\`}}></div></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}`,

  // 4. Questions
  'src/components/Questions/QuestionsPage.jsx': `import AccuracyChart from './AccuracyChart';
import DailyBars from './DailyBars';
import DisciplineTable from './DisciplineTable';
import './Questions.css';

export default function QuestionsPage({ data }) {
  return (
    <div className="questions-page">
      <h1 className="page-title">Questões & evolução</h1>
      <div className="questions-charts">
        <AccuracyChart weeklyData={data.getWeeklyAccuracy()} />
        <DailyBars dailyData={data.getDailyQuestions()} />
      </div>
      <DisciplineTable disciplines={data.disciplineStats} />
    </div>
  );
}`,
  'src/components/Questions/AccuracyChart.jsx': `export default function AccuracyChart({ weeklyData }) { return <div className="card"><h3>% de acerto no tempo</h3><div className="chart-placeholder">Chart</div></div>; }`,
  'src/components/Questions/DailyBars.jsx': `export default function DailyBars({ dailyData }) { return <div className="card"><h3>Questões por dia</h3><div className="chart-placeholder">Bars</div></div>; }`,
  'src/components/Questions/DisciplineTable.jsx': `export default function DisciplineTable({ disciplines }) { return <div className="card"><h3>Acerto por disciplina vs meta</h3><div className="table-placeholder">Table</div></div>; }`,
  'src/components/Questions/Questions.css': `.questions-page { padding: 20px; max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; } .questions-charts { display: grid; grid-template-columns: 2fr 1fr; gap: 20px; } .chart-placeholder { height: 150px; background: var(--bg); display: flex; align-items: center; justify-content: center; border-radius: 8px; margin-top: 10px; }`,

  // 5. Cycle
  'src/components/Cycle/CyclePage.jsx': `import TodayStudy from './TodayStudy';
import CycleQueue from './CycleQueue';
import WeekSchedule from './WeekSchedule';
import './Cycle.css';

export default function CyclePage({ data }) {
  return (
    <div className="cycle-page">
      <h1 className="page-title">Ciclo & agenda</h1>
      <div className="cycle-grid">
        <TodayStudy cycleInfo={data.getCurrentCycleInfo()} schedule={data.weeklySchedule} />
        <CycleQueue cycleInfo={data.getCurrentCycleInfo()} />
      </div>
      <WeekSchedule schedule={data.weeklySchedule} />
    </div>
  );
}`,
  'src/components/Cycle/TodayStudy.jsx': `export default function TodayStudy({ cycleInfo }) { return <div className="card today-study"><h3>Estudo de hoje</h3><p>Próximo do ciclo: {cycleInfo?.queue[0]?.discipline?.name}</p></div>; }`,
  'src/components/Cycle/CycleQueue.jsx': `export default function CycleQueue({ cycleInfo }) { return <div className="card"><h3>Ciclo atual</h3>{cycleInfo?.queue.map((q,i) => <div key={i}>{q.discipline?.name} ({q.hours}h)</div>)}</div>; }`,
  'src/components/Cycle/WeekSchedule.jsx': `export default function WeekSchedule({ schedule }) { return <div className="card"><h3>Rotina da semana</h3><div>Grid placeholder</div></div>; }`,
  'src/components/Cycle/Cycle.css': `.cycle-page { padding: 20px; max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; } .cycle-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; } .today-study { background: linear-gradient(100deg, var(--primary), var(--primary-dark)); color: white; } .today-study h3 { color: white; }`,

  // 6. Edital
  'src/components/Edital/EditalPage.jsx': `import EditalAccordion from './EditalAccordion';
import './Edital.css';

export default function EditalPage({ data }) {
  return (
    <div className="edital-page">
      <h1 className="page-title">Cobertura do edital</h1>
      <div className="edital-list">
        {data.disciplineStats.map(d => (
          <EditalAccordion key={d.id} discipline={d} toggleTopic={data.toggleEditalTopic} />
        ))}
      </div>
    </div>
  );
}`,
  'src/components/Edital/EditalAccordion.jsx': `import { useState } from 'react';
export default function EditalAccordion({ discipline, toggleTopic }) {
  const [open, setOpen] = useState(false);
  const pct = discipline.editalTotal > 0 ? Math.round((discipline.editalCovered / discipline.editalTotal) * 100) : 0;
  return (
    <div className="card edital-accordion">
      <div className="edital-header" onClick={() => setOpen(!open)}>
        <span className="badge">{discipline.abbreviation}</span>
        <strong>{discipline.name}</strong>
        <span className="edital-pct">{pct}% ({discipline.editalCovered}/{discipline.editalTotal})</span>
      </div>
      {open && (
        <div className="edital-body">
          {discipline.editalTopics.map(t => (
            <label key={t.id} className="edital-topic">
              <input type="checkbox" checked={t.covered} onChange={(e) => toggleTopic(t.id, e.target.checked)} />
              {t.topic_name}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}`,
  'src/components/Edital/Edital.css': `.edital-page { padding: 20px; max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; } .edital-list { display: flex; flex-direction: column; gap: 12px; } .edital-header { display: flex; align-items: center; gap: 12px; cursor: pointer; } .edital-body { margin-top: 16px; display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--border); padding-top: 16px; } .edital-topic { display: flex; gap: 8px; font-size: 14px; } .badge { background: var(--muted-bg); padding: 4px 8px; border-radius: 8px; font-size: 12px; font-weight: bold; }`,

};

// Ensure directories exist and write files
Object.entries(files).forEach(([filepath, content]) => {
  const fullPath = path.resolve(filepath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log(`Created ${filepath}`);
});
