import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
