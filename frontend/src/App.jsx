import { CalendarDays, Check, ListTodo, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import api from "./api";

const today = new Date().toISOString().slice(0, 10);

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [tasks, setTasks] = useState([]);
  const [taskTitle, setTaskTitle] = useState("");
  const [dueDate, setDueDate] = useState(today);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDueDate, setEditDueDate] = useState(today);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);

  const upcomingTasks = useMemo(() => tasks.filter((task) => !task.completed), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((task) => task.completed), [tasks]);
  const pageBackground =
    location.pathname === "/completed"
      ? "bg-emerald-100"
      : location.pathname === "/upcoming"
        ? "bg-red-100"
        : "bg-gradient-to-r from-purple-200 to-purple-800";
  const panelBackground =
    location.pathname === "/completed"
      ? "bg-emerald-50"
      : location.pathname === "/upcoming"
        ? "bg-red-50"
        : "bg-pink-50";

  const showNotice = (type, message) => {
    setNotice({ type, message });
    window.clearTimeout(showNotice.timer);
    showNotice.timer = window.setTimeout(() => setNotice(null), 2600);
  };

  const loadTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get("/tasks");
      setTasks(response.data);
    } catch (error) {
      showNotice("error", "Unable to load tasks. Please start the backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleAddTask = async (event) => {
    event.preventDefault();

    if (!taskTitle.trim() || !dueDate) {
      showNotice("warning", "Please enter a task and due date.");
      return;
    }

    const duplicate = tasks.some(
      (task) => task.title.trim().toLowerCase() === taskTitle.trim().toLowerCase()
    );

    if (duplicate) {
      showNotice("warning", "Task already added");
      return;
    }

    try {
      const response = await api.post("/tasks", {
        title: taskTitle,
        dueDate
      });

      setTasks((currentTasks) => [...currentTasks, response.data.task]);
      setTaskTitle("");
      setDueDate(today);
      navigate("/");
      showNotice("success", response.data.message);
    } catch (error) {
      showNotice("warning", error.response?.data?.message || "Unable to add task");
    }
  };

  const toggleComplete = async (task) => {
    try {
      const response = await api.patch(`/tasks/${task._id}`, {
        completed: !task.completed
      });

      setTasks((currentTasks) =>
        currentTasks.map((item) => (item._id === task._id ? response.data.task : item))
      );
    } catch (error) {
      showNotice("error", "Unable to move task");
    }
  };

  const startEditing = (task) => {
    setEditingId(task._id);
    setEditTitle(task.title);
    setEditDueDate(task.dueDate);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle("");
    setEditDueDate(today);
  };

  const saveEdit = async (task) => {
    if (!editTitle.trim() || !editDueDate) {
      showNotice("warning", "Task and due date are required.");
      return;
    }

    const duplicate = tasks.some(
      (item) =>
        item._id !== task._id &&
        item.title.trim().toLowerCase() === editTitle.trim().toLowerCase()
    );

    if (duplicate) {
      showNotice("warning", "Task already added");
      return;
    }

    try {
      const response = await api.patch(`/tasks/${task._id}`, {
        title: editTitle,
        dueDate: editDueDate
      });

      setTasks((currentTasks) =>
        currentTasks.map((item) => (item._id === task._id ? response.data.task : item))
      );
      cancelEditing();
      showNotice("success", "Task updated successfully");
    } catch (error) {
      showNotice("warning", error.response?.data?.message || "Unable to update task");
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((currentTasks) => currentTasks.filter((task) => task._id !== taskId));
      showNotice("success", "Task deleted successfully");
    } catch (error) {
      showNotice("error", "Unable to delete task");
    }
  };

  return (
    <main className={`h-screen overflow-hidden text-black ${pageBackground}`}>
      <nav className="flex flex-col gap-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold">
          <ListTodo aria-hidden="true" size={28} />
          <span>TODO App</span>
        </Link>

        <div className="flex w-full gap-2 sm:w-auto">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex-1 rounded-md border border-black px-4 py-2 text-center font-semibold transition sm:flex-none ${
                isActive ? "bg-black text-white" : "bg-blush-50 text-black"
              }`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/upcoming"
            className={({ isActive }) =>
              `flex-1 rounded-md border border-black px-4 py-2 text-center font-semibold transition sm:flex-none ${
                isActive ? "bg-black text-white" : "bg-blush-50 text-black"
              }`
            }
          >
            Upcoming
          </NavLink>
          <NavLink
            to="/completed"
            className={({ isActive }) =>
              `flex-1 rounded-md border border-black px-4 py-2 text-center font-semibold transition sm:flex-none ${
                isActive ? "bg-black text-white" : "bg-blush-50 text-black"
              }`
            }
          >
            Completed
          </NavLink>
        </div>
      </nav>

      <section className="mx-auto flex w-full max-w-3xl px-5 pb-4 pt-2 sm:px-6">
        <div className={`w-full rounded-lg border-2 border-black p-4 shadow-[6px_6px_0_#000] sm:p-5 ${panelBackground}`}>
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  taskTitle={taskTitle}
                  dueDate={dueDate}
                  notice={notice}
                  loading={loading}
                  tasks={tasks}
                  editingId={editingId}
                  editTitle={editTitle}
                  editDueDate={editDueDate}
                  setTaskTitle={setTaskTitle}
                  setDueDate={setDueDate}
                  setEditTitle={setEditTitle}
                  setEditDueDate={setEditDueDate}
                  handleAddTask={handleAddTask}
                  toggleComplete={toggleComplete}
                  startEditing={startEditing}
                  cancelEditing={cancelEditing}
                  saveEdit={saveEdit}
                  deleteTask={deleteTask}
                />
              }
            />
            <Route
              path="/upcoming"
              element={
                <TaskPage
                  title="Upcoming Tasks"
                  emptyMessage="No upcoming tasks"
                  tasks={upcomingTasks}
                  loading={loading}
                  pageTone="red"
                />
              }
            />
            <Route
              path="/completed"
              element={
                <TaskPage
                  title="Completed Tasks"
                  emptyMessage="No completed tasks"
                  tasks={completedTasks}
                  loading={loading}
                  pageTone="green"
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </section>
    </main>
  );
}

function HomePage({
  taskTitle,
  dueDate,
  notice,
  loading,
  tasks,
  editingId,
  editTitle,
  editDueDate,
  setTaskTitle,
  setDueDate,
  setEditTitle,
  setEditDueDate,
  handleAddTask,
  toggleComplete,
  startEditing,
  cancelEditing,
  saveEdit,
  deleteTask
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640);
  const tasksPerPage = isMobile ? 3 : 5;
  const totalPages = Math.max(1, Math.ceil(tasks.length / tasksPerPage));
  const firstTaskIndex = (currentPage - 1) * tasksPerPage;
  const visibleTasks = tasks.slice(firstTaskIndex, firstTaskIndex + tasksPerPage);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  return (
    <>
          <form onSubmit={handleAddTask} className="space-y-2">
            <h1 className="text-xl font-bold">Add Task</h1>

            <div className="grid gap-3 md:grid-cols-[1fr_170px_auto]">
              <input
                type="text"
                value={taskTitle}
                onChange={(event) => setTaskTitle(event.target.value)}
                placeholder="Enter your task"
                className="min-h-10 rounded-md border border-black bg-white px-4 text-black outline-none focus:ring-2 focus:ring-black"
              />
              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="min-h-10 rounded-md border border-black bg-white px-4 text-black outline-none focus:ring-2 focus:ring-black"
              />
              <button
                type="submit"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-black px-5 font-semibold text-white transition hover:bg-zinc-800"
              >
                <Plus aria-hidden="true" size={18} />
                Add
              </button>
            </div>
          </form>

          {notice && (
            <div
              className={`mt-5 rounded-md border px-4 py-3 font-semibold ${
                notice.type === "success"
                  ? "border-emerald-800 bg-emerald-100 text-black"
                  : "border-red-900 bg-red-100 text-black"
              }`}
            >
              {notice.message}
            </div>
          )}

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between border-b border-black pb-2">
          <h2 className="text-xl font-bold">All Tasks</h2>
          <span className="rounded-md border border-black bg-blush-200 px-3 py-1 text-sm font-bold">
            {tasks.length}
          </span>
        </div>

        {loading ? (
          <p className="py-5 text-center font-semibold">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="rounded-md border border-red-900 bg-red-100 px-4 py-4 text-center font-semibold text-black">
            No tasks added yet
          </p>
        ) : (
          visibleTasks.map((task) => (
            <article key={task._id} className="rounded-md border border-black bg-pink-50 p-2.5">
              {editingId === task._id ? (
                <div className="grid gap-2 md:grid-cols-[1fr_155px_auto_auto]">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(event) => setEditTitle(event.target.value)}
                    className="min-h-9 rounded-md border border-black px-3 outline-none focus:ring-2 focus:ring-black"
                  />
                  <input
                    type="date"
                    value={editDueDate}
                    onChange={(event) => setEditDueDate(event.target.value)}
                    className="min-h-9 rounded-md border border-black px-3 outline-none focus:ring-2 focus:ring-black"
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(task)}
                    className="inline-flex min-h-9 items-center justify-center gap-2 rounded-md bg-black px-4 font-semibold text-white"
                  >
                    <Save aria-hidden="true" size={17} />
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="inline-flex min-h-9 items-center justify-center gap-2 rounded-md border border-black bg-white px-4 font-semibold"
                  >
                    <X aria-hidden="true" size={17} />
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-[auto_1fr_auto] md:items-center">
                  <button
                    type="button"
                    aria-label={task.completed ? "Mark as upcoming" : "Mark as completed"}
                    onClick={() => toggleComplete(task)}
                    className={`flex size-6 items-center justify-center rounded border-2 border-black ${
                      task.completed ? "bg-green-600 text-white" : "bg-white text-black"
                    }`}
                  >
                    {task.completed && <Check aria-hidden="true" size={18} />}
                  </button>

                  <div>
                    <p
                      className={`break-words text-base font-bold ${
                        task.completed ? "text-black line-through" : "text-black"
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs font-semibold">
                      <CalendarDays aria-hidden="true" size={16} />
                      <span>Due date: {task.dueDate}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startEditing(task)}
                      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-md border border-black bg-green-500 px-3 font-semibold text-black hover:bg-green-600"
                    >
                      <Pencil aria-hidden="true" size={16} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task._id)}
                      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-md bg-red-600 px-3 font-semibold text-white hover:bg-red-700"
                    >
                      <Trash2 aria-hidden="true" size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))
        )}

        {tasks.length > tasksPerPage && (
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`min-h-9 rounded-md border border-black px-3 font-semibold ${
                  currentPage === page ? "bg-black text-white" : "bg-white text-black"
                }`}
              >
                Page {page}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function TaskPage({
  title,
  emptyMessage,
  tasks,
  loading,
  pageTone
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const tasksPerPage = 5;
  const totalPages = Math.max(1, Math.ceil(tasks.length / tasksPerPage));
  const firstTaskIndex = (currentPage - 1) * tasksPerPage;
  const visibleTasks = tasks.slice(firstTaskIndex, firstTaskIndex + tasksPerPage);
  const emptyClass =
    pageTone === "green"
      ? "border-emerald-900 bg-emerald-200"
      : "border-red-900 bg-red-200";
  const countClass =
    pageTone === "green" ? "bg-emerald-200" : "bg-red-200";

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between border-b border-black pb-2">
        <h2 className="text-xl font-bold">{title}</h2>
        <span className={`rounded-md border border-black px-3 py-1 text-sm font-bold ${countClass}`}>
          {tasks.length}
        </span>
      </div>

      {loading ? (
        <p className="py-5 text-center font-semibold">Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p className={`rounded-md border px-4 py-4 text-center font-semibold text-black ${emptyClass}`}>
          {emptyMessage}
        </p>
      ) : (
        visibleTasks.map((task) => (
          <article key={task._id} className="rounded-md border border-black bg-white p-2.5">
            <div className="grid gap-4 md:grid-cols-[1fr] md:items-center">
              <div>
                <p className="break-words text-base font-bold">{task.title}</p>
                <div className="mt-0.5 flex items-center gap-2 text-xs font-semibold">
                  <CalendarDays aria-hidden="true" size={16} />
                  <span>Due date: {task.dueDate}</span>
                </div>
              </div>
            </div>
          </article>
        ))
      )}

      {tasks.length > tasksPerPage && (
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setCurrentPage(page)}
              className={`min-h-9 rounded-md border border-black px-3 font-semibold ${
                currentPage === page ? "bg-black text-white" : "bg-white text-black"
              }`}
            >
              Page {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
