import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./UserDashboard.css";
import axios from "axios";
import { FaSignOutAlt } from "react-icons/fa";

const UserDashboard = () => {
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [timetable, setTimetable] = useState({});
  const [tasks, setTasks] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  const [time, setTime] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const userId = localStorage.getItem("userId");
  const userName = localStorage.getItem("userName") || "Student";
  const navigate = useNavigate();

  useEffect(() => {
    fetchTimetable();
    fetchTasks();
    fetchQuotes();
  }, []);

  const fetchTimetable = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/timetable");
      const structured = {};
      res.data.forEach((entry) => {
        structured[entry.day] = entry.periods;
      });
      setTimetable(structured);
    } catch (err) {
      console.error("Error fetching timetable:", err);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/tasks/${userId}`);
      setTasks(res.data);
    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };

  const fetchQuotes = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/quotes");
      setQuotes(res.data);
    } catch (err) {
      console.error("Error fetching quotes:", err);
    }
  };

  const toggleTask = async (taskId) => {
    try {
      await axios.patch(`http://localhost:5000/api/tasks/${taskId}`);
      fetchTasks();
    } catch (err) {
      console.error("Error updating task:", err);
    }
  };

  useEffect(() => {
    let interval;
    if (isRunning && time > 0) {
      interval = setInterval(() => setTime((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, time]);

  const formatTime = (t) => {
    const m = Math.floor(t / 60).toString().padStart(2, "0");
    const s = (t % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const startTimer = () => setIsRunning(true);
  const resetTimer = () => {
    setIsRunning(false);
    setTime(25 * 60);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuoteIndex((prev) => (prev + 1) % (quotes.length || 1));
    }, 7000);
    return () => clearInterval(interval);
  }, [quotes]);

  const currentQuote =
    quotes.length > 0
      ? quotes[currentQuoteIndex].text
      : "Keep going, you're doing great!";
  const completedCount = tasks.filter((t) => t.done).length;

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // Current month info
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = today.toLocaleString("default", { month: "long" });

  return (
    <div className="dashboard-wrapper">
      <aside className="sidebar">
        <h2>🌸 USER PANEL</h2>
        <nav className="sidebar-nav">
          <ul>
            {/* Future nav links go here */}
          </ul>
        </nav>

        {/* Logout button fixed at bottom */}
        <div className="bottom-logout">
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Welcome, {userName} ✨</h1>
        </header>
        <div className="dashboard-grid">
          <div className="card timetable-card">
            <h2>📅 Study Calendar</h2>
            <div className="day-buttons">
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map(
                (day) => (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={selectedDay === day ? "active" : ""}
                  >
                    {day.slice(0, 3)}
                  </button>
                )
              )}
            </div>
            <div className="calendar-grid">
              {(timetable[selectedDay] || []).map((subject, index) => (
                <div key={index} className="calendar-cell">
                  <span className="period-label">Period {index + 1}</span>
                  <span>{subject || "—"}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card tasks-card">
            <h2>✅ Active Goals</h2>
            {tasks.length === 0 ? (
              <p>No tasks yet.</p>
            ) : (
              <ul className="task-list">
                {tasks.map((task) => (
                  <li
                    key={task._id}
                    className={`task-card ${
                      !task.done && new Date(task.dueDate) < new Date()
                        ? "overdue"
                        : ""
                    }`}
                  >
                    <div>
                      <div className="task-title">{task.text}</div>
                      <div className="task-date">
                        📅 {new Date(task.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                    <label>
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(task._id)}
                      />
                      {task.done ? "Done" : "Mark"}
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card timer-card">
            <h2>⏱️ Pomodoro Timer</h2>
            <div className="timer-display">{formatTime(time)}</div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${(time / (25 * 60)) * 100}%`,
                }}
              ></div>
            </div>
            <div className="timer-buttons">
              <button onClick={startTimer} disabled={isRunning}>
                Start
              </button>
              <button onClick={resetTimer}>Reset</button>
            </div>
          </div>

          <div className="card progress-card">
            <h2>📊 Progress</h2>
            <p>
              <strong>{completedCount}</strong> of{" "}
              <strong>{tasks.length}</strong> tasks completed.
            </p>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    tasks.length === 0
                      ? 0
                      : (completedCount / tasks.length) * 100
                  }%`,
                }}
              ></div>
            </div>
          </div>

          <div className="card quote-card">
            <h2>💡 Motivation</h2>
            <blockquote>{currentQuote}</blockquote>
          </div>

          <div className="card month-calendar-card">
            <h2>
              🗓️ {monthName} {year}
            </h2>
            <div className="month-grid">
              {[...Array(daysInMonth)].map((_, idx) => (
                <div key={idx} className="day-cell">
                  {idx + 1}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;
