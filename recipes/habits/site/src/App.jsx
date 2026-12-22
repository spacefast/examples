import { useEffect, useState } from "react";
import { loadState, saveState } from "./lib/storage.js";
import { addDays, fromKey, longDate, toKey, todayKey } from "./lib/date.js";
import { useToday } from "./lib/useToday.js";
import Icon from "./components/Icon.jsx";
import HabitRow from "./components/HabitRow.jsx";
import Ribbon, { daySummary } from "./components/Ribbon.jsx";
import HabitDetail from "./components/HabitDetail.jsx";
import HabitModal from "./components/HabitModal.jsx";
import SettingsModal from "./components/SettingsModal.jsx";

let idCounter = 0;
const newId = () => `h_${Date.now().toString(36)}_${(idCounter++).toString(36)}`;

export default function App() {
  const [state, setState] = useState(loadState);
  const [pickedDay, setPickedDay] = useState(null); // null follows today
  const [openHabitId, setOpenHabitId] = useState(null);
  const [editing, setEditing] = useState(null); // habit object or "new"
  const [showSettings, setShowSettings] = useState(false);

  // Persist on every change and keep the document theme in sync.
  useEffect(() => {
    saveState(state);
    document.documentElement.dataset.theme = state.theme;
    document
      .querySelector('meta[name="theme-color"]')
      .setAttribute("content", state.theme === "dark" ? "#17171b" : "#ffffff");
  }, [state]);

  const tk = useToday();
  const oldest = toKey(addDays(fromKey(tk), -364));

  const update = (patch) => setState((s) => ({ ...s, ...patch }));

  const setHabits = (fn) =>
    setState((s) => ({ ...s, habits: fn(s.habits) }));

  function toggleDay(habitId, key) {
    setHabits((habits) =>
      habits.map((h) => {
        if (h.id !== habitId) return h;
        const done = { ...h.done };
        if (done[key]) delete done[key];
        else done[key] = true;
        return { ...h, done };
      })
    );
  }

  function saveHabit(data) {
    setHabits((habits) => {
      const exists = habits.some((h) => h.id === data.id);
      if (exists) return habits.map((h) => (h.id === data.id ? { ...h, ...data } : h));
      return [
        ...habits,
        {
          id: newId(),
          done: {},
          createdAt: todayKey(),
          ...data,
        },
      ];
    });
    setEditing(null);
  }

  function deleteHabit(habitId) {
    setHabits((habits) => habits.filter((h) => h.id !== habitId));
    setOpenHabitId(null);
  }

  const day = pickedDay && pickedDay <= tk ? pickedDay : tk;
  const describe = daySummary(state.habits);
  const doneCount = state.habits.filter((h) => h.done[day]).length;
  const openHabit = state.habits.find((h) => h.id === openHabitId);
  const pick = (key) => setPickedDay(key === tk ? null : key);
  const step = (n) => pick(toKey(addDays(fromKey(day), n)));

  return (
    <div className="app">
      <header className="top">
        <h1>{state.title.trim() || "My habits"}</h1>
        <button
          className="iconbtn"
          onClick={() => update({ theme: state.theme === "dark" ? "light" : "dark" })}
          aria-label={state.theme === "dark" ? "Light theme" : "Dark theme"}
          title={state.theme === "dark" ? "Light theme" : "Dark theme"}
        >
          <Icon name={state.theme === "dark" ? "sun" : "moon"} />
        </button>
        <button className="iconbtn" onClick={() => setShowSettings(true)} aria-label="Settings" title="Settings">
          <Icon name="settings" />
        </button>
      </header>

      <main>
        <section aria-labelledby="day">
          <div className="dayhead">
            <h2 id="day">{day === tk ? "Today" : longDate(fromKey(day))}</h2>
            <p role="status">
              {state.habits.length === 0
                ? "Add a habit to start"
                : doneCount === state.habits.length
                  ? `All done${day === tk ? " for today" : ""}`
                  : `${doneCount} of ${state.habits.length} done`}
            </p>
            <div className="dayhead__nav">
              {day !== tk && <button className="textbtn" onClick={() => pick(tk)}>Today</button>}
              <button className="iconbtn" onClick={() => step(-1)} disabled={day <= oldest} aria-label="Previous day">
                <Icon name="back" />
              </button>
              <button className="iconbtn" onClick={() => step(1)} disabled={day === tk} aria-label="Next day">
                <Icon name="next" />
              </button>
            </div>
          </div>

          {state.habits.length === 0 && <p className="none">No habits yet.</p>}
          <ul className="strands">
            {state.habits.map((h) => (
              <HabitRow
                key={h.id}
                habit={h}
                dayKey={day}
                onToggle={() => toggleDay(h.id, day)}
                onOpen={() => setOpenHabitId(h.id)}
              />
            ))}
          </ul>
          <button className={`btn${state.habits.length ? "" : " btn--main"}`} onClick={() => setEditing("new")}>
            Add habit
          </button>
        </section>

        <section aria-labelledby="year">
          <h2 id="year">Past 365 days</h2>
          <p className="yearnote">Today is at the start. Select a day to see it above.</p>
          <Ribbon
            habits={state.habits}
            todayKey={tk}
            selected={day}
            onSelect={pick}
            describe={describe}
            label="Past 365 days"
          />
        </section>
      </main>

      <footer className="foot">Saved in this browser only.</footer>

      {openHabit && (
        <HabitDetail
          habit={openHabit}
          weekStart={state.weekStart}
          todayKey={tk}
          onClose={() => setOpenHabitId(null)}
          onToggleDay={(key) => toggleDay(openHabit.id, key)}
          onEdit={() => setEditing(openHabit)}
          onDelete={() => deleteHabit(openHabit.id)}
        />
      )}

      {editing && (
        <HabitModal habit={editing === "new" ? null : editing} onSave={saveHabit} onClose={() => setEditing(null)} />
      )}

      {showSettings && <SettingsModal state={state} onChange={update} onClose={() => setShowSettings(false)} />}
    </div>
  );
}
