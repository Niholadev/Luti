import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Brain,
  Check,
  CheckCircle2,
  Circle,
  Loader2,
  MessageSquare,
  Pencil,
  RotateCcw,
  Send,
  Trash2,
  X
} from "lucide-react";
import { Modal } from "../../components/common/Modal";
import { Button } from "../../components/common/Button";
import { StatusBadge } from "../../components/common/StatusBadge";
import { EmptyState } from "../../components/common/EmptyState";
import { LutiCharacter } from "../../components/character/LutiCharacter";
import { DEMO_CHAT_REPLIES } from "../../data/demoSeed";
import { loadDemoState, resetDemoState, saveDemoState } from "../../services/demoStorageService";
import { validateDemoInput } from "../../utils/validators";

const TABS = [
  { id: "tasks", label: "Tasks", icon: CheckCircle2, hint: "Add a task (e.g. Review sprint notes)" },
  { id: "chat", label: "Chat", icon: MessageSquare, hint: "Say something to Luti (demo reply)" },
  { id: "memory", label: "Memory", icon: Brain, hint: "Add something for Luti to remember" }
];

export function DemoAppModal({ open, activeTab, onTabChange, onClose }) {
  const initialLoadRef = useRef(null);
  if (!initialLoadRef.current) {
    initialLoadRef.current = loadDemoState();
  }
  const [demoState, setDemoState] = useState(initialLoadRef.current.state);
  const [storageWarning, setStorageWarning] = useState(initialLoadRef.current.storageError);
  const hasMutatedRef = useRef(false);
  const [inputValue, setInputValue] = useState("");
  const [inputError, setInputError] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [lutiBehaviour, setLutiBehaviour] = useState("working");
  const [lutiStatus, setLutiStatus] = useState("Ready when you are.");

  const [editingMemoryId, setEditingMemoryId] = useState(null);
  const [editingMemoryText, setEditingMemoryText] = useState("");
  const [editingError, setEditingError] = useState("");

  const replyIdxRef = useRef(0);
  const timeoutRef = useRef(null);
  const tabRefs = useRef([]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!hasMutatedRef.current) return;
    const result = saveDemoState(demoState);
    setStorageWarning(result.error);
  }, [demoState]);

  const persist = (nextStateOrUpdater) => {
    hasMutatedRef.current = true;
    setDemoState(nextStateOrUpdater);
  };

  const handleReset = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    setIsThinking(false);
    setEditingMemoryId(null);
    setInputError("");
    setEditingError("");
    const fresh = resetDemoState();
    hasMutatedRef.current = false;
    setStorageWarning(null);
    setDemoState(fresh);
    setLutiBehaviour("curious");
    setLutiStatus("Demo data restored to defaults.");
  };

  const handleTabKeyDown = (event, index) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = (index + 1) % TABS.length;
      onTabChange(TABS[next].id);
      tabRefs.current[next]?.focus();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      const prev = (index - 1 + TABS.length) % TABS.length;
      onTabChange(TABS[prev].id);
      tabRefs.current[prev]?.focus();
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const check = validateDemoInput(inputValue, activeTab);
    if (!check.valid) {
      setInputError(check.error);
      return;
    }

    setInputError("");
    setInputValue("");

    if (activeTab === "tasks") {
      const nextTask = {
        id: `task-${Date.now()}`,
        title: check.value,
        completed: false,
        createdAt: "Just now"
      };
      persist({ ...demoState, tasks: [nextTask, ...demoState.tasks] });
      setLutiBehaviour("happy");
      setLutiStatus("Added to your local demo task list.");
      return;
    }

    if (activeTab === "memory") {
      const nextMemory = {
        id: `mem-${Date.now()}`,
        text: check.value
      };
      persist({ ...demoState, memories: [nextMemory, ...demoState.memories] });
      setLutiBehaviour("curious");
      setLutiStatus("Remembered in browser storage.");
      return;
    }

    // Chat tab: simulated reply with explicit loading indicator
    const userMsg = { id: `msg-u-${Date.now()}`, sender: "user", text: check.value };
    persist((prev) => ({ ...prev, chat: [...prev.chat, userMsg] }));

    setIsThinking(true);
    setLutiBehaviour("working");
    setLutiStatus("Luti is drafting a simulated reply…");

    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      const replyText = DEMO_CHAT_REPLIES[replyIdxRef.current % DEMO_CHAT_REPLIES.length];
      replyIdxRef.current += 1;

      const replyMsg = { id: `msg-l-${Date.now()}`, sender: "luti", text: replyText };
      persist((prev) => ({
        ...prev,
        chat: [...prev.chat, replyMsg]
      }));
      setIsThinking(false);
      setLutiBehaviour("curious");
      setLutiStatus("Replied (frontend simulation).");
    }, 850);
  };

  const toggleTask = (id) => {
    let wasCompleted = false;
    const tasks = demoState.tasks.map((task) => {
      if (task.id === id) {
        wasCompleted = !task.completed;
        return { ...task, completed: !task.completed };
      }
      return task;
    });
    persist({ ...demoState, tasks });
    setLutiBehaviour(wasCompleted ? "happy" : "sitting");
    setLutiStatus(wasCompleted ? "Nice work! Task marked complete." : "Task reopened.");
  };

  const deleteTask = (id) => {
    persist({
      ...demoState,
      tasks: demoState.tasks.filter((task) => task.id !== id)
    });
    setLutiBehaviour("idle");
    setLutiStatus("Removed task from demo list.");
  };

  const startEditMemory = (item) => {
    setEditingMemoryId(item.id);
    setEditingMemoryText(item.text);
    setEditingError("");
  };

  const saveEditMemory = (id) => {
    const check = validateDemoInput(editingMemoryText, "memory");
    if (!check.valid) {
      setEditingError(check.error);
      return;
    }
    const memories = demoState.memories.map((item) =>
      item.id === id ? { ...item, text: check.value } : item
    );
    persist({ ...demoState, memories });
    setEditingMemoryId(null);
    setEditingError("");
    setLutiBehaviour("curious");
    setLutiStatus("Memory updated in browser storage.");
  };

  const deleteMemory = (id) => {
    persist({
      ...demoState,
      memories: demoState.memories.filter((item) => item.id !== id)
    });
    if (editingMemoryId === id) setEditingMemoryId(null);
    setLutiBehaviour("sitting");
    setLutiStatus("Memory item forgotten.");
  };

  const currentTabConfig = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Interactive Frontend Sandbox"
      title="Luti Demo Preview"
      maxWidthClass="max-w-4xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
        <StatusBadge tone="demo">
          Simulated demo · Stored locally in browser only
        </StatusBadge>
        <Button variant="ghost" size="sm" onClick={handleReset}>
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset demo data</span>
        </Button>
      </div>

      {storageWarning && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-2xl border border-[#ffd166]/40 bg-[#ffd166]/10 px-4 py-2.5 text-xs text-[#ffe08a]"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{storageWarning}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-[160px_1fr_200px] gap-5 items-start">
        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Demo workspace sections"
          className="flex md:flex-col gap-2 overflow-x-auto pb-1 md:pb-0"
        >
          {TABS.map((tab, index) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`demo-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`demo-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                onClick={() => {
                  setInputError("");
                  onTabChange(tab.id);
                }}
                className={`flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-medium border transition cursor-pointer whitespace-nowrap ${
                  selected
                    ? "bg-[#f5f7ff] text-[#101426] border-transparent font-semibold"
                    : "bg-[#19233e]/60 text-[#b2bdd4] border-white/12 hover:text-[#f5f7ff] hover:border-white/25"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Panel */}
        <div
          role="tabpanel"
          id={`demo-panel-${activeTab}`}
          aria-labelledby={`demo-tab-${activeTab}`}
          className="min-w-0 rounded-2xl bg-[#19233e]/70 border border-white/12 p-4 flex flex-col justify-between min-h-[340px]"
        >
          <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
            {activeTab === "tasks" &&
              (demoState.tasks.length === 0 ? (
                <EmptyState
                  icon={CheckCircle2}
                  title="No tasks left"
                  description="Add a new task below or restore the sample task list."
                  actionLabel="Restore defaults"
                  onAction={handleReset}
                />
              ) : (
                <ul className="space-y-2 list-none p-0 m-0">
                  {demoState.tasks.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#101426]/80 border border-white/10 px-3.5 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        aria-pressed={task.completed}
                        className="flex items-center gap-2.5 text-left bg-transparent border-0 p-0 cursor-pointer min-w-0 flex-1"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#57ddf2] shrink-0" aria-hidden="true" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#a9a3ef] shrink-0" aria-hidden="true" />
                        )}
                        <span
                          className={`text-sm truncate ${
                            task.completed ? "line-through text-[#b2bdd4]/60" : "text-[#f5f7ff]"
                          }`}
                        >
                          {task.title}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        aria-label={`Delete task ${task.title}`}
                        className="p-1.5 rounded-lg text-[#b2bdd4] hover:text-[#ff7b8a] hover:bg-white/5 bg-transparent border-0 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              ))}

            {activeTab === "chat" && (
              <div role="log" aria-live="polite" className="space-y-2.5">
                {demoState.chat.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-2xl px-3.5 py-2.5 text-sm max-w-[88%] ${
                      msg.sender === "user"
                        ? "ml-auto bg-[#a9a3ef] text-[#101426] font-medium"
                        : "bg-[#101426] text-[#f5f7ff] border border-white/10"
                    }`}
                  >
                    <span className="sr-only">{msg.sender === "user" ? "You: " : "Luti: "}</span>
                    {msg.text}
                  </div>
                ))}
                {isThinking && (
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-[#101426] border border-white/10 px-3.5 py-2 text-xs font-mono-label text-[#57ddf2]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>Luti is thinking…</span>
                  </div>
                )}
              </div>
            )}

            {activeTab === "memory" &&
              (demoState.memories.length === 0 ? (
                <EmptyState
                  icon={Brain}
                  title="No saved memories"
                  description="Add something for Luti to remember below, or restore the sample memories."
                  actionLabel="Restore defaults"
                  onAction={handleReset}
                />
              ) : (
                <ul className="space-y-2 list-none p-0 m-0">
                  {demoState.memories.map((item) => {
                    const isEditing = editingMemoryId === item.id;
                    return (
                      <li
                        key={item.id}
                        className="rounded-xl bg-[#101426]/80 border border-white/10 px-3.5 py-2.5"
                      >
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={editingMemoryText}
                              onChange={(e) => {
                                setEditingMemoryText(e.target.value);
                                if (editingError) setEditingError("");
                              }}
                              aria-label="Edit remembered note"
                              className="w-full rounded-xl bg-[#19233e] border border-[#57ddf2] px-3 py-1.5 text-sm text-[#f5f7ff]"
                            />
                            {editingError && (
                              <p role="alert" className="text-xs text-[#ff7b8a] m-0">
                                {editingError}
                              </p>
                            )}
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMemoryId(null);
                                  setEditingError("");
                                }}
                                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs bg-white/5 text-[#b2bdd4] border border-white/15 cursor-pointer"
                              >
                                <X className="w-3 h-3" /> Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => saveEditMemory(item.id)}
                                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs bg-[#57ddf2] text-[#101426] font-semibold border-0 cursor-pointer"
                              >
                                <Check className="w-3 h-3" /> Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm text-[#f5f7ff] m-0 leading-snug">{item.text}</p>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditMemory(item)}
                                aria-label={`Edit memory: ${item.text}`}
                                className="p-1.5 rounded-lg text-[#b2bdd4] hover:text-[#57ddf2] hover:bg-white/5 bg-transparent border-0 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteMemory(item.id)}
                                aria-label={`Delete memory: ${item.text}`}
                                className="p-1.5 rounded-lg text-[#b2bdd4] hover:text-[#ff7b8a] hover:bg-white/5 bg-transparent border-0 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ))}
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-4 pt-3 border-t border-white/10">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (inputError) setInputError("");
                }}
                placeholder={currentTabConfig.hint}
                aria-label={currentTabConfig.hint}
                aria-invalid={Boolean(inputError)}
                disabled={isThinking}
                className="flex-1 min-w-0 rounded-full bg-[#101426] border border-white/25 px-4 py-2 text-sm text-[#f5f7ff] placeholder:text-[#b2bdd4]/60"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isThinking}
                aria-label={`Submit ${currentTabConfig.label.toLowerCase()} entry`}
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{activeTab === "chat" ? "Send" : "Add"}</span>
              </Button>
            </div>
            {inputError && (
              <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-[#ff7b8a] m-0">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{inputError}</span>
              </p>
            )}
          </form>
        </div>

        {/* Character Feedback Column */}
        <aside className="rounded-2xl bg-[#19233e]/50 border border-white/10 p-4 text-center flex flex-col items-center">
          <div className="w-32 h-32">
            <LutiCharacter behaviour={lutiBehaviour} personality="curious" />
          </div>
          <p
            aria-live="polite"
            className="mt-3 font-mono-label text-xs text-[#b2bdd4] leading-relaxed"
          >
            {lutiStatus}
          </p>
        </aside>
      </div>
    </Modal>
  );
}
