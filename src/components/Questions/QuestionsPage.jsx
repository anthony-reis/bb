import AccuracyChart from './AccuracyChart';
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
}