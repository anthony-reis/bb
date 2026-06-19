import TodayStudy from './TodayStudy';
import CycleManager from './CycleManager';
import AgendaCalendar from './AgendaCalendar';
import './Cycle.css';

export default function CyclePage({ data }) {
  const {
    disciplines,
    cycleEntries,
    weeklySchedule,
    profile,
    toggleCycleEntry,
    updateCycleHours,
    getCurrentCycleInfo,
  } = data;

  const cycleInfo = getCurrentCycleInfo();

  return (
    <div className="cycle-page">
      <h1 className="page-title">Ciclo & agenda</h1>

      <TodayStudy cycleInfo={cycleInfo} schedule={weeklySchedule} />

      <CycleManager
        disciplines={disciplines}
        cycleEntries={cycleEntries}
        onToggle={toggleCycleEntry}
        onUpdateHours={updateCycleHours}
      />

      <AgendaCalendar
        schedule={weeklySchedule}
        cycleEntries={cycleEntries}
        disciplines={disciplines}
        profile={profile}
      />
    </div>
  );
}
