import StatsCards from './StatsCards';
import ContinueCard from './ContinueCard';
import ActivityHeatmap from './ActivityHeatmap';
import EvolutionChart from './EvolutionChart';
import DisciplineProgress from './DisciplineProgress';
import Achievements from './Achievements';
import { useState } from 'react';
import LogStudyModal from '../Modals/LogStudyModal';
import './HomePage.css';

export default function HomePage({ data }) {
  const {
    todayQuestions, todayMinutes, profile, studySessions,
    getWeeklyAccuracy, disciplineStats, achievements,
    logStudySession, logQuestions, updateLessonPages, updateLessonStatus,
  } = data;

  const [modalConfig, setModalConfig] = useState(null);
  const [showFabMenu, setShowFabMenu] = useState(false);

  const cycleInfo = data.getCurrentCycleInfo();
  const currentDisc = cycleInfo?.queue[0]?.discipline;
  const discStat = disciplineStats.find(d => d.id === currentDisc?.id);
  const nextLesson = discStat?.lessons
    ?.filter(l => l.status !== 'concluido')
    ?.sort((a, b) => a.sort_order - b.sort_order)[0]
    ?? discStat?.lessons?.[0];

  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="home-page">
      <header className="home-header">
        <p className="home-date">{today}</p>
        <h1 className="home-title">Bora evoluir hoje.</h1>
        <p className="home-subtitle">Meta diária: {profile?.daily_questions_goal - todayQuestions > 0 ? profile?.daily_questions_goal - todayQuestions : 0} questões e {profile?.daily_minutes_goal - todayMinutes > 0 ? profile?.daily_minutes_goal - todayMinutes : 0} minutos restantes.</p>
      </header>

      <StatsCards data={data} />
      <ContinueCard
        disciplineName={currentDisc?.name ?? ''}
        lessonTitle={nextLesson?.title ?? 'Primeira aula do ciclo'}
        page={nextLesson?.pages_read ?? 0}
        pagesTotal={nextLesson?.pages_total ?? 0}
        onContinue={nextLesson ? () => setModalConfig({ defaultType: 'pdf', defaultDiscId: currentDisc?.id, defaultLessonId: nextLesson?.id }) : null}
      />

      <div className="home-charts-grid">
        <ActivityHeatmap sessions={studySessions} />
        <EvolutionChart weeklyData={getWeeklyAccuracy()} />
      </div>

      <DisciplineProgress disciplines={disciplineStats} />
      <Achievements achievements={achievements} />

      <div className="fab-container">
        {showFabMenu && (
          <div className="fab-menu">
            <button className="btn btn-primary" onClick={() => { setModalConfig({ defaultType: 'pdf' }); setShowFabMenu(false); }}>Registrar Estudo</button>
            <button className="btn btn-primary" onClick={() => { setModalConfig({ defaultType: 'questoes' }); setShowFabMenu(false); }}>Registrar Questões</button>
          </div>
        )}
        <button className="fab-button" onClick={() => setShowFabMenu(!showFabMenu)}>+</button>
      </div>

      {modalConfig && (
        <LogStudyModal
          disciplines={disciplineStats}
          onClose={() => setModalConfig(null)}
          onSaveSession={logStudySession}
          onSaveQuestions={logQuestions}
          onSavePages={updateLessonPages}
          onConcluirLesson={updateLessonStatus}
          defaultType={modalConfig.defaultType}
          defaultDiscId={modalConfig.defaultDiscId}
          defaultLessonId={modalConfig.defaultLessonId}
        />
      )}
    </div>
  );
}
