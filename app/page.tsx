"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Todo = {
  id: number;
  text: string;
  completed: boolean;
  editing?: boolean;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  // Загружаем сохранённые задачи и тему
  useEffect(() => {
    const saved = localStorage.getItem("todos");
    const savedTheme = localStorage.getItem("theme");
    if (saved) setTodos(JSON.parse(saved));
    if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
  }, []);

  // Сохраняем в localStorage
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  // --- Handlers ---
  const addTodo = () => {
    if (!input.trim()) return;
    const newTodo: Todo = {
      id: Date.now(),
      text: input.trim(),
      completed: false,
    };
    setTodos((prev) => [...prev, newTodo]);
    setInput("");
  };

  const toggleTodo = (id: number) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: number) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const startEdit = (id: number) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, editing: true } : { ...todo, editing: false }
      )
    );
  };

  const saveEdit = (id: number, newText: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id
          ? { ...todo, text: newText.trim(), editing: false }
          : todo
      )
    );
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // --- Сортировка: активные вверх, выполненные вниз ---
  const sortedTodos = [...todos].sort((a, b) =>
    a.completed === b.completed ? 0 : a.completed ? 1 : -1
  );

  // --- Тема ---
  const bg =
    theme === "dark"
      ? "from-slate-900 via-gray-900 to-black text-white"
      : "from-gray-100 via-white to-gray-200 text-gray-900";

  const card =
    theme === "dark"
      ? "bg-white/10 backdrop-blur-xl border border-white/10 shadow-2xl"
      : "bg-white border border-gray-300 shadow-xl";

  return (
    <main
      className={`min-h-screen flex flex-col items-center justify-start bg-gradient-to-br ${bg} p-6 transition-all duration-500`}
    >
      {/* Тема */}
      <div className="w-full max-w-md flex justify-end">
        <button
          onClick={toggleTheme}
          className="p-2 mb-4 rounded-full text-xl hover:scale-110 transition-transform"
          title="Сменить тему"
        >
          {theme === "dark" ? "🌞" : "🌙"}
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`w-full max-w-md ${card} rounded-2xl p-6`}
      >
        <h1 className="text-3xl font-semibold text-center mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          My To-Do List
        </h1>

        {/* Input */}
        <div className="relative flex items-center mb-6">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Добавь задачу..."
            className={`flex-grow px-4 py-3 rounded-xl outline-none transition-all duration-200 shadow-inner ${
              theme === "dark"
                ? "bg-slate-800/80 text-white placeholder-gray-400 border border-slate-600 focus:ring-2 focus:ring-blue-500"
                : "bg-gray-100 text-gray-900 placeholder-gray-500 border border-gray-300 focus:ring-2 focus:ring-blue-400"
            }`}
          />
          <button
            onClick={addTodo}
            className="absolute right-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all duration-200 active:scale-95 shadow-md"
          >
            +
          </button>
        </div>

        {/* Список */}
        <ul className="space-y-3">
          <AnimatePresence>
            {sortedTodos.length === 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-gray-400"
              >
                Нет задач 😌
              </motion.p>
            )}

            {sortedTodos.map((todo) => (
              <motion.li
                key={todo.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.2 }}
                className={`flex justify-between items-center rounded-xl px-4 py-3 shadow-md border transition-all ${
                  theme === "dark"
                    ? "bg-slate-700/70 border-slate-600 hover:bg-slate-700"
                    : "bg-gray-100 border-gray-300 hover:bg-gray-200"
                }`}
              >
                {todo.editing ? (
                  <input
                    autoFocus
                    defaultValue={todo.text}
                    onBlur={(e) => saveEdit(todo.id, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter")
                        saveEdit(todo.id, (e.target as HTMLInputElement).value);
                    }}
                    className={`flex-grow px-2 py-1 rounded outline-none ${
                      theme === "dark"
                        ? "bg-slate-800 text-white"
                        : "bg-white text-gray-900"
                    }`}
                  />
                ) : (
                  <span
                    onClick={() => toggleTodo(todo.id)}
                    className={`flex-grow cursor-pointer select-none transition-all ${
                      todo.completed
                        ? "line-through opacity-60"
                        : "opacity-100"
                    }`}
                  >
                    {todo.text}
                  </span>
                )}

                <div className="flex gap-3 ml-2 text-lg">
                  {!todo.editing && (
                    <button
                      onClick={() => startEdit(todo.id)}
                      className="text-yellow-400 hover:text-yellow-300"
                      title="Редактировать"
                    >
                      ✏️
                    </button>
                  )}
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="text-red-500 hover:text-red-400"
                    title="Удалить"
                  >
                    🗑️
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </motion.div>
    </main>
  );
}
