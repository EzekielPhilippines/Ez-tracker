'use client';

import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChevronDown, ChevronUp, Plus, X } from 'lucide-react';

const CAMPAIGN_START = new Date(2026, 5, 26);
const CAMPAIGN_END = new Date(2026, 6, 15);

const FOOD_MACROS = {
  'chicken breast': { protein: 31, carbs: 0, fat: 3.6, calories: 165 },
  'rice': { protein: 2.7, carbs: 28, fat: 0.3, calories: 130 },
  'pasta': { protein: 5.3, carbs: 31, fat: 0.3, calories: 161 },
  'eggs': { protein: 13, carbs: 1.1, fat: 11, calories: 155 },
  'olive oil': { protein: 0, carbs: 0, fat: 14, calories: 120 },
  'broccoli': { protein: 2.8, carbs: 7, fat: 0.4, calories: 34 },
  'sweet potato': { protein: 1.6, carbs: 20.7, fat: 0.1, calories: 86 },
  'salmon': { protein: 25, carbs: 0, fat: 13, calories: 208 },
  'almonds': { protein: 6, carbs: 6, fat: 14, calories: 161 },
  'banana': { protein: 1.1, carbs: 27, fat: 0.3, calories: 105 },
  'peanut butter': { protein: 8, carbs: 7, fat: 16, calories: 188 },
  'greek yogurt': { protein: 20, carbs: 7, fat: 5, calories: 146 },
  'beans': { protein: 15, carbs: 20, fat: 0.5, calories: 127 },
};

// Brand colors
const COLORS = {
  oliveGreen: '#556B2F',
  lightBrown: '#8B7355',
  eggshellWhite: '#F0F1E8',
  beige: '#D4C5B9',
  darkBg: '#1a1410',
  cardBg: '#2a2420',
};

export default function PerformanceTracker() {
  const [data, setData] = useState({
    ezekiel: { dailyLogs: {}, weeklyWeights: [] },
    iskander: { dailyLogs: {}, weeklyWeights: [] },
  });

  const [activeUser, setActiveUser] = useState('ezekiel');
  const [activeTab, setActiveTab] = useState('today');
  const [expandedSections, setExpandedSections] = useState({
    gym: true,
    food: true,
    checks: true,
    outreach: true,
  });

  useEffect(() => {
    const saved = localStorage.getItem('dual-tracker');
    if (saved) setData(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('dual-tracker', JSON.stringify(data));
  }, [data]);

  const today = new Date().toISOString().split('T')[0];
  const userData = data[activeUser];
  const todayLog = userData.dailyLogs[today] || getEmptyDayLog();

  function getEmptyDayLog() {
    return {
      date: today,
      weight: '',
      prayer: false,
      journaling: 0,
      reading: 0,
      emails: 0,
      posts: { instagram: 0, tiktok: 0, youtube: 0 },
      meals: [],
      exercises: [],
      expenses: 0,
    };
  }

  function updateTodayLog(updates) {
    setData({
      ...data,
      [activeUser]: {
        ...userData,
        dailyLogs: {
          ...userData.dailyLogs,
          [today]: { ...todayLog, ...updates },
        },
      },
    });
  }

  function addMeal(meal) {
    updateTodayLog({ meals: [...todayLog.meals, meal] });
  }

  function removeMeal(index) {
    updateTodayLog({ meals: todayLog.meals.filter((_, i) => i !== index) });
  }

  function addExercise(exercise) {
    updateTodayLog({ exercises: [...todayLog.exercises, exercise] });
  }

  function removeExercise(index) {
    updateTodayLog({ exercises: todayLog.exercises.filter((_, i) => i !== index) });
  }

  function recordWeight(weight) {
    const newWeights = [...userData.weeklyWeights];
    const existing = newWeights.find((w) => w.date === today);
    if (existing) {
      existing.weight = parseFloat(weight);
    } else {
      newWeights.push({ date: today, weight: parseFloat(weight) });
    }
    setData({
      ...data,
      [activeUser]: {
        ...userData,
        weeklyWeights: newWeights.sort((a, b) => new Date(a.date) - new Date(b.date)),
      },
    });
    updateTodayLog({ weight });
  }

  function calculateDayMacros() {
    return todayLog.meals.reduce(
      (acc, meal) => {
        const macro = FOOD_MACROS[meal.name.toLowerCase()] || { protein: 0, carbs: 0, fat: 0, calories: 0 };
        return {
          protein: acc.protein + macro.protein * (meal.quantity || 1),
          carbs: acc.carbs + macro.carbs * (meal.quantity || 1),
          fat: acc.fat + macro.fat * (meal.quantity || 1),
          calories: acc.calories + macro.calories * (meal.quantity || 1),
        };
      },
      { protein: 0, carbs: 0, fat: 0, calories: 0 }
    );
  }

  const dayMacros = calculateDayMacros();
  const totalPosts = todayLog.posts.instagram + todayLog.posts.tiktok + todayLog.posts.youtube;
  const sortedDates = Object.keys(userData.dailyLogs).sort();
  const campaignDays = sortedDates.length;

  const weeklyData = sortedDates.map((dateStr) => {
    const log = userData.dailyLogs[dateStr];
    return {
      date: new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      emails: log.emails,
      posts: log.posts.instagram + log.posts.tiktok + log.posts.youtube,
      reading: log.reading,
      journaling: log.journaling,
      expenses: log.expenses,
    };
  });

  return (
    <div style={{ backgroundColor: COLORS.darkBg }} className="min-h-screen text-white p-6 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header with Bonsai Tree */}
        <div className="mb-10">
          <div className="flex justify-between items-start mb-8">
            <div>
              <div className="flex items-center gap-4 mb-2">
                <BonsaiTree />
                <h1 className="text-5xl font-black" style={{ color: COLORS.oliveGreen }}>
                  96-DAY SPRINT
                </h1>
              </div>
              <p className="text-lg ml-16" style={{ color: COLORS.lightBrown }}>
                Spain Campaign • June 26 – July 15 • Growing Together
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-black" style={{ color: COLORS.oliveGreen }}>
                Day {campaignDays}
              </div>
              <div className="text-sm mt-2" style={{ color: COLORS.beige }}>
                20 days remaining
              </div>
            </div>
          </div>

          {/* User Toggle */}
          <div className="flex gap-4 mb-8">
            {['ezekiel', 'iskander'].map((user) => (
              <button
                key={user}
                onClick={() => {
                  setActiveUser(user);
                  setActiveTab('today');
                }}
                className={`px-8 py-3 font-bold text-lg transition rounded-lg ${
                  activeUser === user ? 'text-white' : 'text-gray-400 hover:text-gray-300'
                }`}
                style={{
                  backgroundColor: activeUser === user ? COLORS.oliveGreen : 'transparent',
                  borderBottom: activeUser === user ? `4px solid ${COLORS.lightBrown}` : 'none',
                }}
              >
                {user === 'ezekiel' ? '🔥 EZEKIEL' : '⚡ ISKANDER'}
              </button>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatBox label="Weight" value={todayLog.weight ? `${todayLog.weight} kg` : '—'} />
            <StatBox
              label="Emails"
              value={`${todayLog.emails}/50`}
              highlight={todayLog.emails >= 50}
            />
            <StatBox
              label="Posts"
              value={`${totalPosts}/5`}
              highlight={totalPosts >= 5}
            />
            <StatBox
              label="Reading"
              value={`${todayLog.reading}/10 pg`}
              highlight={todayLog.reading >= 10}
            />
            <StatBox label="Expenses" value={`€${todayLog.expenses.toFixed(2)}`} />
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8 border-b" style={{ borderColor: COLORS.lightBrown }}>
          <div className="flex gap-6">
            {['today', 'weekly', 'comparison'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-0 py-4 font-bold text-lg transition border-b-4 ${
                  activeTab === tab ? 'text-white' : 'text-gray-500'
                }`}
                style={{
                  borderColor: activeTab === tab ? COLORS.oliveGreen : 'transparent',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {tab === 'today' && '📋 Today'}
                {tab === 'weekly' && '📊 Week Review'}
                {tab === 'comparison' && '⚔️ Head-to-Head'}
              </button>
            ))}
          </div>
        </div>

        {/* TODAY TAB */}
        {activeTab === 'today' && (
          <div className="space-y-6">
            <CollapsibleSection
              title="Daily Discipline"
              expanded={expandedSections.checks}
              onToggle={() => setExpandedSections({ ...expandedSections, checks: !expandedSections.checks })}
              icon="🎯"
            >
              <div className="space-y-4">
                <CheckboxInput
                  label="Prayer & Reflection (20 min)"
                  checked={todayLog.prayer}
                  onChange={(e) => updateTodayLog({ prayer: e.target.checked })}
                />
                <NumberInput
                  label="Journaling (minutes)"
                  value={todayLog.journaling}
                  onChange={(e) => updateTodayLog({ journaling: parseInt(e.target.value) || 0 })}
                />
                <NumberInput
                  label="Reading (pages)"
                  value={todayLog.reading}
                  onChange={(e) => updateTodayLog({ reading: parseInt(e.target.value) || 0 })}
                />
                <NumberInput
                  label="Weight (kg)"
                  value={todayLog.weight}
                  onChange={(e) => {
                    updateTodayLog({ weight: e.target.value });
                    if (e.target.value) recordWeight(e.target.value);
                  }}
                  step="0.1"
                />
              </div>
            </CollapsibleSection>

            <CollapsibleSection
              title="Outreach & Content"
              expanded={expandedSections.outreach}
              onToggle={() => setExpandedSections({ ...expandedSections, outreach: !expandedSections.outreach })}
              icon="📢"
            >
              <div className="space-y-4">
                <NumberInput
                  label="Emails Sent (target: 50)"
                  value={todayLog.emails}
                  onChange={(e) => updateTodayLog({ emails: parseInt(e.target.value) || 0 })}
                />
                <div>
                  <label className="block font-bold mb-3" style={{ color: COLORS.oliveGreen }}>
                    Content Posts (target: 5)
                  </label>
                  <div className="space-y-2">
                    {['instagram', 'tiktok', 'youtube'].map((platform) => (
                      <div key={platform} className="flex items-center gap-3">
                        <label className="text-sm capitalize w-24">{platform}</label>
                        <input
                          type="number"
                          value={todayLog.posts[platform]}
                          onChange={(e) =>
                            updateTodayLog({
                              posts: { ...todayLog.posts, [platform]: parseInt(e.target.value) || 0 },
                            })
                          }
                          className="w-16 px-3 py-2 text-white text-sm rounded"
                          style={{ backgroundColor: COLORS.lightBrown }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CollapsibleSection>

            <CollapsibleSection
              title={`Gym (${todayLog.exercises.length} exercises)`}
              expanded={expandedSections.gym}
              onToggle={() => setExpandedSections({ ...expandedSections, gym: !expandedSections.gym })}
              icon="💪"
            >
              <div className="space-y-3">
                {todayLog.exercises.map((ex, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 p-4 rounded-lg"
                    style={{ backgroundColor: COLORS.lightBrown }}
                  >
                    <div>
                      <div className="font-bold">{ex.name}</div>
                      <div className="text-sm" style={{ color: COLORS.eggshellWhite }}>
                        {ex.weight}kg × {ex.sets} sets
                      </div>
                    </div>
                    <button onClick={() => removeExercise(idx)} className="text-red-400 hover:text-red-300">
                      <X size={18} />
                    </button>
                  </div>
                ))}
                <AddExerciseForm onAdd={addExercise} />
              </div>
            </CollapsibleSection>

            <CollapsibleSection
              title={`Nutrition (${todayLog.meals.length} meals)`}
              expanded={expandedSections.food}
              onToggle={() => setExpandedSections({ ...expandedSections, food: !expandedSections.food })}
              icon="🍗"
            >
              <div className="space-y-4">
                {todayLog.meals.length > 0 && (
                  <div className="p-6 rounded-lg border-2" style={{ backgroundColor: COLORS.lightBrown, borderColor: COLORS.oliveGreen }}>
                    <div className="text-xs font-bold mb-4 uppercase" style={{ color: COLORS.oliveGreen }}>
                      Daily Totals
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <div className="text-xs" style={{ color: COLORS.eggshellWhite }}>
                          Calories
                        </div>
                        <div className="text-2xl font-black" style={{ color: COLORS.oliveGreen }}>
                          {Math.round(dayMacros.calories)}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs" style={{ color: COLORS.eggshellWhite }}>
                          Protein
                        </div>
                        <div className="text-2xl font-black" style={{ color: COLORS.oliveGreen }}>
                          {Math.round(dayMacros.protein)}g
                        </div>
                      </div>
                      <div>
                        <div className="text-xs" style={{ color: COLORS.eggshellWhite }}>
                          Carbs
                        </div>
                        <div className="text-2xl font-black" style={{ color: COLORS.oliveGreen }}>
                          {Math.round(dayMacros.carbs)}g
                        </div>
                      </div>
                      <div>
                        <div className="text-xs" style={{ color: COLORS.eggshellWhite }}>
                          Fat
                        </div>
                        <div className="text-2xl font-black" style={{ color: COLORS.oliveGreen }}>
                          {Math.round(dayMacros.fat)}g
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {todayLog.meals.map((meal, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-3 rounded-lg"
                      style={{ backgroundColor: COLORS.lightBrown }}
                    >
                      <div className="text-sm">
                        <div className="font-semibold">{meal.name}</div>
                        <div style={{ color: COLORS.eggshellWhite }} className="text-xs">
                          {meal.quantity}x ~
                          {Math.round((FOOD_MACROS[meal.name.toLowerCase()]?.calories || 0) * meal.quantity)} cal
                        </div>
                      </div>
                      <button onClick={() => removeMeal(idx)} className="text-red-400 hover:text-red-300">
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <AddMealForm onAdd={addMeal} foodOptions={Object.keys(FOOD_MACROS)} />
              </div>
            </CollapsibleSection>

            <CollapsibleSection title="Daily Expenses" expanded={true} onToggle={() => {}} icon="💰">
              <NumberInput
                label="Total Expenses (€)"
                value={todayLog.expenses}
                onChange={(e) => updateTodayLog({ expenses: parseFloat(e.target.value) || 0 })}
                step="0.01"
              />
            </CollapsibleSection>
          </div>
        )}

        {/* WEEKLY TAB */}
        {activeTab === 'weekly' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <ChartCard title="Outreach Momentum">
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={weeklyData.slice(-7)}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.lightBrown} />
                    <XAxis dataKey="date" stroke={COLORS.eggshellWhite} />
                    <YAxis stroke={COLORS.eggshellWhite} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: COLORS.cardBg,
                        border: `2px solid ${COLORS.oliveGreen}`,
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="emails" fill={COLORS.oliveGreen} name="Emails" />
                    <Bar dataKey="posts" fill={COLORS.lightBrown} name="Posts" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Discipline Tracking">
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={weeklyData.slice(-7)}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.lightBrown} />
                    <XAxis dataKey="date" stroke={COLORS.eggshellWhite} />
                    <YAxis stroke={COLORS.eggshellWhite} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: COLORS.cardBg,
                        border: `2px solid ${COLORS.lightBrown}`,
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="reading" fill={COLORS.oliveGreen} name="Pages Read" />
                    <Bar dataKey="journaling" fill={COLORS.lightBrown} name="Journal (min)" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              {userData.weeklyWeights.length > 1 && (
                <ChartCard title="Weight Progression">
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={userData.weeklyWeights.slice(-7)}>
                      <CartesianGrid strokeDasharray="3 3" stroke={COLORS.lightBrown} />
                      <XAxis dataKey="date" stroke={COLORS.eggshellWhite} />
                      <YAxis stroke={COLORS.eggshellWhite} domain="dataMin - 1" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: COLORS.cardBg,
                          border: `2px solid ${COLORS.oliveGreen}`,
                          borderRadius: '8px',
                        }}
                      />
                      <Line type="monotone" dataKey="weight" stroke={COLORS.oliveGreen} strokeWidth={3} dot={{ fill: COLORS.lightBrown, r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
              )}

              <ChartCard title="Weekly Spend">
                <div className="flex items-end justify-center h-64">
                  <div className="text-center">
                    <div className="text-5xl font-black" style={{ color: COLORS.oliveGreen }}>
                      €{weeklyData.slice(-7).reduce((sum, d) => sum + d.expenses, 0).toFixed(2)}
                    </div>
                    <div className="text-sm mt-3" style={{ color: COLORS.eggshellWhite }}>
                      Last 7 days • €
                      {(weeklyData.slice(-7).reduce((sum, d) => sum + d.expenses, 0) / 7).toFixed(2)} daily avg
                    </div>
                  </div>
                </div>
              </ChartCard>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <CampaignStat
                label="Total Emails Sent"
                value={sortedDates.reduce((sum, d) => sum + userData.dailyLogs[d].emails, 0)}
                target={50 * campaignDays}
                icon="📧"
              />
              <CampaignStat
                label="Total Posts"
                value={sortedDates.reduce((sum, d) => {
                  const log = userData.dailyLogs[d];
                  return sum + log.posts.instagram + log.posts.tiktok + log.posts.youtube;
                }, 0)}
                target={5 * campaignDays}
                icon="📸"
              />
              <CampaignStat
                label="Pages Read"
                value={sortedDates.reduce((sum, d) => sum + userData.dailyLogs[d].reading, 0)}
                target={10 * campaignDays}
                icon="📖"
              />
            </div>
          </div>
        )}

        {/* COMPARISON TAB */}
        {activeTab === 'comparison' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <ChartCard title="Emails: Head-to-Head">
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={weeklyData.slice(-7)}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.lightBrown} />
                    <XAxis dataKey="date" stroke={COLORS.eggshellWhite} />
                    <YAxis stroke={COLORS.eggshellWhite} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: COLORS.cardBg,
                        border: `2px solid ${COLORS.oliveGreen}`,
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="emails" fill={activeUser === 'ezekiel' ? COLORS.oliveGreen : COLORS.lightBrown} name={`${activeUser} Emails`} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Content Output Comparison">
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={weeklyData.slice(-7)}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.lightBrown} />
                    <XAxis dataKey="date" stroke={COLORS.eggshellWhite} />
                    <YAxis stroke={COLORS.eggshellWhite} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: COLORS.cardBg,
                        border: `2px solid ${COLORS.lightBrown}`,
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="posts" fill={activeUser === 'ezekiel' ? COLORS.oliveGreen : COLORS.lightBrown} name={`${activeUser} Posts`} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ComparisonCard
                user1Name="Ezekiel"
                user1Value={sortedDates.reduce((sum, d) => sum + data.ezekiel.dailyLogs[d].emails, 0)}
                user2Name="Iskander"
                user2Value={sortedDates.reduce((sum, d) => sum + (data.iskander.dailyLogs[d]?.emails || 0), 0)}
                label="Total Emails"
              />
              <ComparisonCard
                user1Name="Ezekiel"
                user1Value={sortedDates.reduce((sum, d) => {
                  const log = data.ezekiel.dailyLogs[d];
                  return sum + log.posts.instagram + log.posts.tiktok + log.posts.youtube;
                }, 0)}
                user2Name="Iskander"
                user2Value={sortedDates.reduce((sum, d) => {
                  const log = data.iskander.dailyLogs[d];
                  return sum + (log?.posts?.instagram || 0) + (log?.posts?.tiktok || 0) + (log?.posts?.youtube || 0);
                }, 0)}
                label="Total Posts"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Bonsai Tree Component
function BonsaiTree() {
  return (
    <svg width="40" height="50" viewBox="0 0 40 50" xmlns="http://www.w3.org/2000/svg">
      {/* Pot */}
      <rect x="14" y="38" width="12" height="8" fill="#8B7355" rx="1" />
      <rect x="13" y="36" width="14" height="2" fill="#A0826D" />
      
      {/* Soil */}
      <ellipse cx="20" cy="38" rx="7" ry="2" fill="#6B5D54" />

      {/* Trunk */}
      <line x1="20" y1="38" x2="20" y2="20" stroke="#556B2F" strokeWidth="2" />

      {/* Main branches */}
      <circle cx="12" cy="18" r="5" fill="#556B2F" opacity="0.8" />
      <circle cx="28" cy="18" r="5" fill="#556B2F" opacity="0.8" />
      <circle cx="20" cy="12" r="6" fill="#556B2F" opacity="0.8" />

      {/* Growth highlights */}
      <circle cx="11" cy="17" r="2" fill="#7CB342" opacity="0.6" />
      <circle cx="29" cy="17" r="2" fill="#7CB342" opacity="0.6" />
      <circle cx="20" cy="10" r="2.5" fill="#7CB342" opacity="0.6" />
    </svg>
  );
}

function StatBox({ label, value, highlight }) {
  return (
    <div
      className="p-4 rounded-lg font-bold text-center"
      style={{
        backgroundColor: COLORS.cardBg,
        borderLeft: highlight ? `4px solid ${COLORS.oliveGreen}` : `4px solid ${COLORS.lightBrown}`,
      }}
    >
      <div className="text-xs mb-2" style={{ color: COLORS.eggshellWhite }}>
        {label}
      </div>
      <div className="text-xl" style={{ color: highlight ? COLORS.oliveGreen : COLORS.lightBrown }}>
        {value}
      </div>
    </div>
  );
}

function CollapsibleSection({ title, expanded, onToggle, icon, children }) {
  return (
    <div className="rounded-lg overflow-hidden border-2" style={{ backgroundColor: COLORS.cardBg, borderColor: COLORS.lightBrown }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 hover:opacity-80 transition font-bold text-lg"
        style={{ backgroundColor: COLORS.darkBg }}
      >
        <span>
          {icon} {title}
        </span>
        {expanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
      </button>
      {expanded && <div className="p-6 border-t-2" style={{ borderColor: COLORS.lightBrown }}>{children}</div>}
    </div>
  );
}

function NumberInput({ label, value, onChange, step = '1' }) {
  return (
    <div>
      <label className="block font-bold mb-2" style={{ color: COLORS.oliveGreen }}>
        {label}
      </label>
      <input
        type="number"
        step={step}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-3 rounded-lg text-white font-semibold"
        style={{ backgroundColor: COLORS.lightBrown }}
      />
    </div>
  );
}

function CheckboxInput({ label, checked, onChange }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-6 h-6 rounded cursor-pointer"
        style={{ accentColor: COLORS.oliveGreen }}
      />
      <label className="font-semibold flex-1">{label}</label>
      {checked && <span style={{ color: COLORS.oliveGreen }} className="font-black">
        ✓
      </span>}
    </div>
  );
}

function AddExerciseForm({ onAdd }) {
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [sets, setSets] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name && weight && sets) {
      onAdd({ name, weight: parseFloat(weight), sets: parseInt(sets) });
      setName('');
      setWeight('');
      setSets('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        placeholder="Exercise"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full px-4 py-2 rounded-lg text-white"
        style={{ backgroundColor: COLORS.lightBrown }}
      />
      <div className="flex gap-2">
        <input
          type="number"
          placeholder="Weight (kg)"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          className="flex-1 px-4 py-2 rounded-lg text-white"
          style={{ backgroundColor: COLORS.lightBrown }}
        />
        <input
          type="number"
          placeholder="Sets"
          value={sets}
          onChange={(e) => setSets(e.target.value)}
          className="w-20 px-4 py-2 rounded-lg text-white"
          style={{ backgroundColor: COLORS.lightBrown }}
        />
        <button
          type="submit"
          className="px-6 py-2 rounded-lg text-white font-bold flex items-center gap-2 transition hover:opacity-80"
          style={{ backgroundColor: COLORS.oliveGreen }}
        >
          <Plus size={18} /> Add
        </button>
      </div>
    </form>
  );
}

function AddMealForm({ onAdd, foodOptions }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name) {
      onAdd({ name, quantity: parseFloat(quantity) });
      setName('');
      setQuantity(1);
      setShowSuggestions(false);
    }
  };

  const filtered = foodOptions.filter((f) => f.toLowerCase().includes(name.toLowerCase()));

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="relative">
        <input
          type="text"
          placeholder="Food item"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setShowSuggestions(e.target.value.length > 0);
          }}
          className="w-full px-4 py-2 rounded-lg text-white"
          style={{ backgroundColor: COLORS.lightBrown }}
        />
        {showSuggestions && filtered.length > 0 && (
          <div className="absolute top-full left-0 right-0 rounded-lg mt-1 z-10 max-h-32 overflow-y-auto" style={{ backgroundColor: COLORS.cardBg }}>
            {filtered.map((food) => (
              <button
                key={food}
                type="button"
                onClick={() => {
                  setName(food);
                  setShowSuggestions(false);
                }}
                className="w-full text-left px-4 py-2 text-sm hover:opacity-80 transition"
              >
                {food}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <input
          type="number"
          step="0.5"
          min="0.5"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="w-20 px-4 py-2 rounded-lg text-white"
          style={{ backgroundColor: COLORS.lightBrown }}
        />
        <button
          type="submit"
          className="flex-1 px-6 py-2 rounded-lg text-white font-bold flex items-center justify-center gap-2 transition hover:opacity-80"
          style={{ backgroundColor: COLORS.oliveGreen }}
        >
          <Plus size={18} /> Log Meal
        </button>
      </div>
    </form>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="rounded-lg p-6 border-2" style={{ backgroundColor: COLORS.cardBg, borderColor: COLORS.lightBrown }}>
      <h3 className="font-black text-lg mb-4" style={{ color: COLORS.oliveGreen }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function CampaignStat({ label, value, target, icon }) {
  const percentage = Math.round((value / target) * 100);
  const isOnTrack = percentage >= 100;

  return (
    <div className="p-6 rounded-lg border-2" style={{ backgroundColor: COLORS.cardBg, borderColor: isOnTrack ? COLORS.oliveGreen : COLORS.lightBrown }}>
      <div className="flex items-center justify-between mb-3">
        <div className="text-3xl">{icon}</div>
        <div className="text-right">
          <div className="text-xs" style={{ color: COLORS.eggshellWhite }}>
            {label}
          </div>
          <div className="text-2xl font-black" style={{ color: isOnTrack ? COLORS.oliveGreen : COLORS.lightBrown }}>
            {value}/{target}
          </div>
        </div>
      </div>
      <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: COLORS.lightBrown }}>
        <div
          className="h-full transition-all"
          style={{
            width: `${Math.min(percentage, 100)}%`,
            backgroundColor: isOnTrack ? COLORS.oliveGreen : COLORS.lightBrown,
          }}
        />
      </div>
      <div className="text-xs mt-2" style={{ color: COLORS.eggshellWhite }}>
        {percentage}% of target
      </div>
    </div>
  );
}

function ComparisonCard({ user1Name, user1Value, user2Name, user2Value, label }) {
  const user1Ahead = user1Value > user2Value;

  return (
    <div className="p-6 rounded-lg border-2" style={{ backgroundColor: COLORS.cardBg, borderColor: COLORS.lightBrown }}>
      <h4 className="font-black mb-6" style={{ color: COLORS.oliveGreen }}>
        {label}
      </h4>
      <div className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="font-bold">{user1Name}</span>
            <span className="text-2xl font-black" style={{ color: COLORS.oliveGreen }}>
              {user1Value}
            </span>
          </div>
          <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: COLORS.lightBrown }}>
            <div
              className="h-full transition-all"
              style={{
                width: `${Math.min(100, (user1Value / Math.max(user1Value, user2Value, 1)) * 100)}%`,
                backgroundColor: COLORS.oliveGreen,
              }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="font-bold">{user2Name}</span>
            <span className="text-2xl font-black" style={{ color: COLORS.lightBrown }}>
              {user2Value}
            </span>
          </div>
          <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: COLORS.lightBrown }}>
            <div
              className="h-full transition-all"
              style={{
                width: `${Math.min(100, (user2Value / Math.max(user1Value, user2Value, 1)) * 100)}%`,
                backgroundColor: COLORS.lightBrown,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}