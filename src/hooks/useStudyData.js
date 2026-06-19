import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useStudyData() {
  const [disciplines, setDisciplines] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [questionTopics, setQuestionTopics] = useState([]);
  const [editalTopics, setEditalTopics] = useState([]);
  const [studySessions, setStudySessions] = useState([]);
  const [questionLogs, setQuestionLogs] = useState([]);
  const [cycleEntries, setCycleEntries] = useState([]);
  const [weeklySchedule, setWeeklySchedule] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [
        { data: disc },
        { data: les },
        { data: qt },
        { data: et },
        { data: ss },
        { data: ql },
        { data: ce },
        { data: ws },
        { data: ach },
        { data: prof },
      ] = await Promise.all([
        supabase.from('disciplines').select('*').order('sort_order'),
        supabase.from('lessons').select('*').order('discipline_id, sort_order'),
        supabase.from('question_topics').select('*').order('discipline_id, sort_order'),
        supabase.from('edital_topics').select('*').order('discipline_id, id'),
        supabase.from('study_sessions').select('*').order('session_date', { ascending: false }),
        supabase.from('question_logs').select('*').order('log_date', { ascending: false }),
        supabase.from('cycle_entries').select('*').order('cycle_order'),
        supabase.from('weekly_schedule').select('*').order('day_of_week, hour_start'),
        supabase.from('achievements').select('*').order('id'),
        supabase.from('user_profile').select('*').eq('id', 1).single(),
      ]);

      setDisciplines(disc || []);
      setLessons(les || []);
      setQuestionTopics(qt || []);
      setEditalTopics(et || []);
      setStudySessions(ss || []);
      setQuestionLogs(ql || []);
      setCycleEntries(ce || []);
      setWeeklySchedule(ws || []);
      setAchievements(ach || []);
      setProfile(prof);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Log a study session
  const logStudySession = useCallback(async (disciplineId, lessonId, durationMinutes, activityType = 'pdf') => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase.from('study_sessions').insert({
      discipline_id: disciplineId,
      lesson_id: lessonId,
      duration_minutes: durationMinutes,
      session_date: today,
      activity_type: activityType,
    }).select().single();

    if (error) { console.error(error); return null; }

    // Update XP
    const xpGain = durationMinutes * 2;
    if (profile) {
      await supabase.from('user_profile').update({
        xp: profile.xp + xpGain,
        last_study_date: today,
      }).eq('id', 1);
    }

    await fetchAll();
    return data;
  }, [profile, fetchAll]);

  // Log questions
  const logQuestions = useCallback(async (questionTopicId, disciplineId, total, correct) => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase.from('question_logs').insert({
      question_topic_id: questionTopicId,
      discipline_id: disciplineId,
      total_questions: total,
      correct_questions: correct,
      log_date: today,
    }).select().single();

    if (error) { console.error(error); return null; }

    // Update XP
    const xpGain = total * 10;
    if (profile) {
      await supabase.from('user_profile').update({
        xp: profile.xp + xpGain,
      }).eq('id', 1);
    }

    await fetchAll();
    return data;
  }, [profile, fetchAll]);

  // Update lesson status
  const updateLessonStatus = useCallback(async (lessonId, status) => {
    const { error } = await supabase.from('lessons').update({ status }).eq('id', lessonId);
    if (error) console.error(error);
    else await fetchAll();
  }, [fetchAll]);

  // Update edital topic coverage
  const toggleEditalTopic = useCallback(async (topicId, covered) => {
    const { error } = await supabase.from('edital_topics').update({ covered }).eq('id', topicId);
    if (error) console.error(error);
    else await fetchAll();
  }, [fetchAll]);

  // Update pages read for a lesson
  const updateLessonPages = useCallback(async (lessonId, pagesRead) => {
    const { error } = await supabase.from('lessons').update({ pages_read: pagesRead }).eq('id', lessonId);
    if (error) console.error(error);
    else await fetchAll();
  }, [fetchAll]);

  // Toggle a discipline active/inactive in the cycle
  const toggleCycleEntry = useCallback(async (disciplineId, active) => {
    const { error } = await supabase.from('cycle_entries').update({ active }).eq('discipline_id', disciplineId);
    if (error) console.error(error);
    else await fetchAll();
  }, [fetchAll]);

  // Update hours for a cycle entry
  const updateCycleHours = useCallback(async (disciplineId, hours) => {
    const { error } = await supabase.from('cycle_entries').update({ hours }).eq('discipline_id', disciplineId);
    if (error) console.error(error);
    else await fetchAll();
  }, [fetchAll]);

  // Computed values
  const today = new Date().toISOString().split('T')[0];

  const todaySessions = studySessions.filter(s => s.session_date === today);
  const todayQuestionLogs = questionLogs.filter(q => q.log_date === today);

  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.duration_minutes, 0);
  const todayQuestions = todayQuestionLogs.reduce((sum, q) => sum + q.total_questions, 0);
  const todayCorrect = todayQuestionLogs.reduce((sum, q) => sum + q.correct_questions, 0);

  const totalQuestions = questionLogs.reduce((sum, q) => sum + q.total_questions, 0);
  const totalCorrect = questionLogs.reduce((sum, q) => sum + q.correct_questions, 0);
  const totalMinutes = studySessions.reduce((sum, s) => sum + s.duration_minutes, 0);

  // Streak calculation
  const calculateStreak = useCallback(() => {
    const dates = [...new Set(studySessions.map(s => s.session_date))].sort().reverse();
    if (dates.length === 0) return 0;

    let streak = 0;
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    for (let i = 0; i < dates.length; i++) {
      const expected = new Date(todayDate);
      expected.setDate(expected.getDate() - i);
      const expectedStr = expected.toISOString().split('T')[0];

      if (dates.includes(expectedStr)) {
        streak++;
      } else if (i === 0) {
        // Today might not have a session yet, check yesterday
        continue;
      } else {
        break;
      }
    }
    return streak;
  }, [studySessions]);

  // Discipline stats
  const disciplineStats = disciplines.map(d => {
    const dLessons = lessons.filter(l => l.discipline_id === d.id);
    const dQuestionTopics = questionTopics.filter(qt => qt.discipline_id === d.id);
    const dQuestionLogs = questionLogs.filter(ql => ql.discipline_id === d.id);
    const dEditalTopics = editalTopics.filter(et => et.discipline_id === d.id);
    const dSessions = studySessions.filter(s => s.discipline_id === d.id);

    const completedLessons = dLessons.filter(l => l.status === 'concluido').length;
    const totalLessonCount = dLessons.length;
    const progress = totalLessonCount > 0 ? Math.round(completedLessons / totalLessonCount * 100) : 0;

    const qTotal = dQuestionLogs.reduce((s, q) => s + q.total_questions, 0);
    const qCorrect = dQuestionLogs.reduce((s, q) => s + q.correct_questions, 0);
    const accuracy = qTotal > 0 ? Math.round(qCorrect / qTotal * 100) : 0;

    const editalCovered = dEditalTopics.filter(t => t.covered).length;
    const editalTotal = dEditalTopics.length;

    const totalStudyMinutes = dSessions.reduce((s, sess) => s + sess.duration_minutes, 0);

    return {
      ...d,
      lessons: dLessons,
      questionTopics: dQuestionTopics,
      questionLogs: dQuestionLogs,
      editalTopics: dEditalTopics,
      completedLessons,
      totalLessonCount,
      progress,
      qTotal,
      qCorrect,
      accuracy,
      editalCovered,
      editalTotal,
      totalStudyMinutes,
    };
  });

  // Weekly accuracy for evolution chart
  const getWeeklyAccuracy = useCallback(() => {
    const weeks = [];
    const now = new Date();
    for (let w = 11; w >= 0; w--) {
      const weekEnd = new Date(now);
      weekEnd.setDate(weekEnd.getDate() - w * 7);
      const weekStart = new Date(weekEnd);
      weekStart.setDate(weekStart.getDate() - 7);

      const weekStartStr = weekStart.toISOString().split('T')[0];
      const weekEndStr = weekEnd.toISOString().split('T')[0];

      const weekLogs = questionLogs.filter(q => q.log_date >= weekStartStr && q.log_date <= weekEndStr);
      const total = weekLogs.reduce((s, q) => s + q.total_questions, 0);
      const correct = weekLogs.reduce((s, q) => s + q.correct_questions, 0);

      weeks.push({
        total,
        correct,
        accuracy: total > 0 ? Math.round(correct / total * 100) : null,
      });
    }
    return weeks;
  }, [questionLogs]);

  // Daily questions for bar chart (last 14 days)
  const getDailyQuestions = useCallback(() => {
    const days = [];
    const now = new Date();
    for (let d = 13; d >= 0; d--) {
      const date = new Date(now);
      date.setDate(date.getDate() - d);
      const dateStr = date.toISOString().split('T')[0];

      const dayLogs = questionLogs.filter(q => q.log_date === dateStr);
      const total = dayLogs.reduce((s, q) => s + q.total_questions, 0);
      days.push({ date: dateStr, total });
    }
    return days;
  }, [questionLogs]);

  // Current cycle discipline (only active entries)
  const getCurrentCycleInfo = useCallback(() => {
    const active = cycleEntries.filter(e => e.active !== false);
    if (!profile || active.length === 0) return null;
    const pos = profile.current_cycle_position % active.length;
    const queueSize = 4;
    const queue = [];
    for (let i = 0; i < queueSize && i < active.length; i++) {
      const idx = (pos + i) % active.length;
      const entry = active[idx];
      const disc = disciplines.find(d => d.id === entry.discipline_id);
      queue.push({ ...entry, discipline: disc, isActive: i === 0 });
    }
    return { position: pos, queue };
  }, [profile, cycleEntries, disciplines]);

  return {
    // Raw data
    disciplines,
    lessons,
    questionTopics,
    editalTopics,
    studySessions,
    questionLogs,
    cycleEntries,
    weeklySchedule,
    achievements,
    profile,
    loading,

    // Actions
    logStudySession,
    logQuestions,
    updateLessonStatus,
    updateLessonPages,
    toggleEditalTopic,
    toggleCycleEntry,
    updateCycleHours,
    fetchAll,

    // Computed
    todayMinutes,
    todayQuestions,
    todayCorrect,
    totalQuestions,
    totalCorrect,
    totalMinutes,
    disciplineStats,
    streak: calculateStreak(),

    // Chart data
    getWeeklyAccuracy,
    getDailyQuestions,
    getCurrentCycleInfo,
  };
}
