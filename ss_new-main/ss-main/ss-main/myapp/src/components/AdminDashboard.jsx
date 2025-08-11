import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminDashboard.css";
import { FaSignOutAlt } from "react-icons/fa";

const AdminDashboard = () => {
  const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const [timetable, setTimetable] = useState({});
  const [tasks, setTasks] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [taskInput, setTaskInput] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [quoteInput, setQuoteInput] = useState("");
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());

  const navigate = useNavigate();

  useEffect(() => {
    fetchTimetable();
    fetchTasks();
    fetchQuotes();
  }, []);

  const fetchTimetable = async () => {
    const res = await axios.get("http://localhost:5000/api/timetable");
    const structured = {};
    res.data.forEach(entry => {
      structured[entry.day] = entry.periods;
    });
    setTimetable(structured);
  };

  const fetchTasks = async () => {
    const res = await axios.get("http://localhost:5000/api/tasks");
    setTasks(res.data);
  };

  const fetchQuotes = async () => {
    const res = await axios.get("http://localhost:5000/api/quotes");
    setQuotes(res.data);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const handlePeriodChange = (day, i, value) => {
    const updated = [...(timetable[day] || Array(7).fill(""))];
    updated[i] = value;
    setTimetable({ ...timetable, [day]: updated });
  };

  const saveTimetableDay = async (day) => {
    await axios.put(`http://localhost:5000/api/timetable/${day}`, {
      periods: timetable[day],
    });
    alert(`✅ Timetable saved for ${day}`);
  };

  const addTask = async () => {
    if (!taskInput || !taskDueDate) return;
    await axios.post("http://localhost:5000/api/tasks", {
      text: taskInput,
      dueDate: taskDueDate,
    });
    setTaskInput("");
    setTaskDueDate("");
    fetchTasks();
  };

  const addQuote = async () => {
    if (quoteInput.trim()) {
      await axios.post("http://localhost:5000/api/quotes", { text: quoteInput });
      setQuoteInput("");
      fetchQuotes();
    }
  };
 
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = today.toLocaleString("default", { month: "long" });

  return (
    <div className="dashboard-wrapper">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2>Admin Panel</h2>
        <button className="logout-btn" onClick={handleLogout}>
          <FaSignOutAlt /> Logout
        </button>
      </aside>

      {/* Main */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Welcome, Admin 👑</h1>
        </header>

        {/* Grid for top cards */}
        <div className="dashboard-grid">
          {/* Timetable */}
          <div className="card">
            <h2>📅 Timetable</h2>
            <div className="day-buttons">
              {weekDays.map(day => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={selectedDay === day ? "active" : ""}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
            <div className="calendar-grid">
              {(timetable[selectedDay] || Array(7).fill("")).map((subject, i) => (
                <div key={i} className="calendar-cell">
                  <label>Period {i + 1}</label>
                  <input
                    value={subject}
                    onChange={e => handlePeriodChange(selectedDay, i, e.target.value)}
                  />
                </div>
              ))}
            </div>
            <button onClick={() => saveTimetableDay(selectedDay)}>Save Day</button>
          </div>

          {/* Tasks */}
          <div className="card">
            <h2>✅ Tasks</h2>
            <input
              type="text"
              placeholder="Task Description"
              value={taskInput}
              onChange={e => setTaskInput(e.target.value)}
            />
            <input
              type="date"
              value={taskDueDate}
              onChange={e => setTaskDueDate(e.target.value)}
            />
            <button onClick={addTask}>Add Task</button>
            <ul>
              {tasks.map(task => (
                <li key={task._id}>{task.text} - {task.dueDate?.slice(0, 10)}</li>
              ))}
            </ul>
          </div>

          {/* Quotes */}
          <div className="card">
            <h2>💡 Quotes</h2>
            <input
              type="text"
              placeholder="New Quote"
              value={quoteInput}
              onChange={e => setQuoteInput(e.target.value)}
            />
            <button onClick={addQuote}>Add Quote</button>
            <ul>
              {quotes.map(q => (
                <li key={q._id}>"{q.text}"</li>
              ))}
            </ul>
          </div>
        </div>

       <div className="card month-calendar-card">
            <h2>🗓️ {monthName} {year}</h2>
            <div className="month-grid">
              {[...Array(daysInMonth)].map((_, idx) => (
                <div key={idx} className="day-cell">
                  {idx + 1}
                </div>
              ))}
            </div>
          </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
