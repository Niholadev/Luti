import { api } from "./api.js";

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
        node.className = className;
    }
    if (text !== undefined) {
        node.textContent = text;
    }
    return node;
}

export class LutiUI {
    constructor(onLocalStateChange) {
        this.onLocalStateChange = onLocalStateChange;
        this.activeTab = "chat";
        this.quietMode = false;
        this.chatHistory = [];
        this.memorySearch = "";
        this.toastTimer = null;

        this.connectionPill = document.getElementById("connection-pill");
        this.connectionLabel = document.getElementById("connection-label");
        this.quietBtn = document.getElementById("quiet-mode-btn");
        this.panelContent = document.getElementById("panel-content");
        this.toastEl = document.getElementById("toast");
        this.tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
        this.stateButtons = Array.from(document.querySelectorAll(".chip-btn"));

        this._bindShellControls();
        this.renderActiveTab();
    }

    _bindShellControls() {
        this.tabButtons.forEach((button) => {
            button.addEventListener("click", () => {
                this.activeTab = button.dataset.tab;
                this.tabButtons.forEach((btn) =>
                    btn.classList.toggle("active", btn === button)
                );
                this.renderActiveTab();
            });
        });

        this.stateButtons.forEach((button) => {
            button.addEventListener("click", async () => {
                const state = button.dataset.state;
                this.onLocalStateChange(state);
                this.setActiveCharacterState(state);

                try {
                    await api.setCharacterState(state);
                } catch {
                    this.showToast("Backend offline — state changed locally only.", "error");
                }
            });
        });

        this.quietBtn.addEventListener("click", async () => {
            const next = !this.quietMode;
            try {
                const result = await api.setQuietMode(next);
                this.setQuietModeUI(result.quiet_mode);
                this.showToast(
                    result.quiet_mode ? "Quiet Mode enabled." : "Quiet Mode disabled.",
                    "success"
                );
            } catch (err) {
                this.showToast(err.message, "error");
            }
        });
    }

    setConnectionStatus(online) {
        this.connectionPill.classList.toggle("pill-online", online);
        this.connectionPill.classList.toggle("pill-offline", !online);
        this.connectionLabel.textContent = online ? "Connected" : "Offline";

        if (online) {
            this.syncStatus();
        }
    }

    setActiveCharacterState(state) {
        this.stateButtons.forEach((btn) =>
            btn.classList.toggle("active", btn.dataset.state === state)
        );
    }

    setQuietModeUI(enabled) {
        this.quietMode = Boolean(enabled);
        this.quietBtn.classList.toggle("active", this.quietMode);
        this.quietBtn.setAttribute("aria-pressed", String(this.quietMode));
        this.quietBtn.textContent = `Quiet Mode: ${this.quietMode ? "On" : "Off"}`;
    }

    async syncStatus() {
        try {
            const status = await api.getBehaviourStatus();
            this.setQuietModeUI(status.quiet_mode);
            this.setActiveCharacterState(status.character_state);
        } catch {
            // Leave current UI status intact when backend is unavailable.
        }
    }

    showToast(message, variant = "success") {
        this.toastEl.textContent = message;
        this.toastEl.className = `toast ${variant}`;
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => {
            this.toastEl.classList.add("hidden");
        }, 3200);
    }

    async renderActiveTab() {
        this.panelContent.replaceChildren(el("p", "empty-state", "Loading..."));

        try {
            switch (this.activeTab) {
                case "chat":
                    await this._renderChat();
                    break;
                case "tasks":
                    await this._renderTasks();
                    break;
                case "projects":
                    await this._renderProjects();
                    break;
                case "reminders":
                    await this._renderReminders();
                    break;
                case "memories":
                    await this._renderMemories();
                    break;
                case "settings":
                    await this._renderSettings();
                    break;
            }
        } catch (err) {
            const msg = el("div", "empty-state", `Could not reach backend: ${err.message}`);
            this.panelContent.replaceChildren(msg);
        }
    }

    // ------------------------------------------
    // Chat
    // ------------------------------------------
    async _renderChat() {
        let aiStatus = { available: false, provider: "ollama", model: "llama3.2" };
        try {
            aiStatus = await api.getAiStatus();
        } catch {
            // Show offline badge gracefully.
        }

        const header = el("div", "section-header");
        header.appendChild(el("h2", "section-title", "Chat"));
        const badge = el(
            "span",
            `pill ${aiStatus.available ? "pill-online" : "pill-warn"}`,
            aiStatus.available
                ? `${aiStatus.provider}: ${aiStatus.model}`
                : "AI Offline (local Ollama)"
        );
        header.appendChild(badge);

        const thread = el("div", "chat-messages");
        const renderMessages = () => {
            thread.replaceChildren();
            if (this.chatHistory.length === 0) {
                thread.appendChild(
                    el("div", "empty-state", "Start a conversation with Luti. Tasks, projects, and reminders keep working even if Ollama is offline.")
                );
                return;
            }
            this.chatHistory.forEach((entry) => {
                thread.appendChild(el("div", `chat-bubble ${entry.role}`, entry.content));
            });
            thread.scrollTop = thread.scrollHeight;
        };
        renderMessages();

        const form = document.createElement("form");
        form.className = "form-grid";
        const row = el("div", "form-row");
        const input = el("input", "input");
        input.placeholder = "Ask Luti something...";
        const sendBtn = el("button", "btn btn-primary", "Send");
        sendBtn.type = "submit";
        sendBtn.style.flex = "0 0 auto";
        row.append(input, sendBtn);
        form.appendChild(row);

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const text = input.value.trim();
            if (!text) {
                return;
            }
            const historyPayload = this.chatHistory
                .filter((m) => m.role === "user" || m.role === "assistant")
                .slice(-10);

            this.chatHistory.push({ role: "user", content: text });
            input.value = "";
            sendBtn.disabled = true;
            renderMessages();

            try {
                const reply = await api.sendChat(text, historyPayload);
                this.chatHistory.push({ role: "assistant", content: reply.reply });
            } catch (err) {
                this.chatHistory.push({ role: "system", content: err.message });
            } finally {
                sendBtn.disabled = false;
                renderMessages();
            }
        });

        this.panelContent.replaceChildren(header, thread, form);
    }

    // ------------------------------------------
    // Tasks
    // ------------------------------------------
    async _renderTasks() {
        const [tasks, projects] = await Promise.all([
            api.listTasks(),
            api.listProjects(),
        ]);
        const projectMap = new Map(projects.map((p) => [p.id, p.name]));

        const header = el("div", "section-header");
        header.appendChild(el("h2", "section-title", `Tasks (${tasks.length})`));

        const form = document.createElement("form");
        form.className = "form-grid";
        const titleInput = el("input", "input");
        titleInput.placeholder = "New task title...";

        const row = el("div", "form-row");
        const prioritySelect = el("select", "select");
        ["normal", "high", "low"].forEach((level) => {
            const opt = el("option", null, `Priority: ${level}`);
            opt.value = level;
            prioritySelect.appendChild(opt);
        });

        const projectSelect = el("select", "select");
        const noneOpt = el("option", null, "No project");
        noneOpt.value = "";
        projectSelect.appendChild(noneOpt);
        projects.forEach((project) => {
            const opt = el("option", null, project.name);
            opt.value = project.id;
            projectSelect.appendChild(opt);
        });

        const addBtn = el("button", "btn btn-primary", "Add");
        addBtn.type = "submit";
        addBtn.style.flex = "0 0 auto";
        row.append(prioritySelect, projectSelect, addBtn);
        form.append(titleInput, row);

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const title = titleInput.value.trim();
            if (!title) {
                return;
            }
            try {
                await api.createTask({
                    title,
                    priority: prioritySelect.value,
                    project_id: projectSelect.value || null,
                });
                this.showToast("Task created.");
                await this._renderTasks();
            } catch (err) {
                this.showToast(err.message, "error");
            }
        });

        const list = el("div", null);
        list.style.display = "flex";
        list.style.flexDirection = "column";
        list.style.gap = "10px";

        if (tasks.length === 0) {
            list.appendChild(el("div", "empty-state", "No tasks yet. Add your first task above."));
        } else {
            tasks.forEach((task) => {
                const isDone = task.status === "completed";
                const card = el("article", `card ${isDone ? "done" : ""}`);
                const top = el("div", "card-row");
                top.appendChild(el("span", "card-title", task.title));

                const actions = el("div", "card-actions");
                const toggleBtn = el("button", "btn btn-small", isDone ? "Reopen" : "Complete");
                toggleBtn.addEventListener("click", async () => {
                    try {
                        await api.updateTask(task.id, {
                            status: isDone ? "pending" : "completed",
                        });
                        await this._renderTasks();
                    } catch (err) {
                        this.showToast(err.message, "error");
                    }
                });
                const deleteBtn = el("button", "btn btn-small btn-danger", "Delete");
                deleteBtn.addEventListener("click", async () => {
                    try {
                        await api.deleteTask(task.id);
                        await this._renderTasks();
                    } catch (err) {
                        this.showToast(err.message, "error");
                    }
                });
                actions.append(toggleBtn, deleteBtn);
                top.appendChild(actions);

                const meta = el("div", "card-meta");
                meta.appendChild(
                    el("span", `pill ${task.priority === "high" ? "pill-warn" : "pill-info"}`, task.priority)
                );
                if (task.project_id && projectMap.has(task.project_id)) {
                    meta.appendChild(el("span", "pill pill-online", projectMap.get(task.project_id)));
                }
                if (task.due_at) {
                    meta.appendChild(el("span", null, `Due ${new Date(task.due_at).toLocaleDateString()}`));
                }

                card.append(top, meta);
                list.appendChild(card);
            });
        }

        this.panelContent.replaceChildren(header, form, list);
    }

    // ------------------------------------------
    // Projects
    // ------------------------------------------
    async _renderProjects() {
        const projects = await api.listProjects();
        const header = el("div", "section-header");
        header.appendChild(el("h2", "section-title", `Projects (${projects.length})`));

        const form = document.createElement("form");
        form.className = "form-grid";
        const nameInput = el("input", "input");
        nameInput.placeholder = "Project workspace name...";
        const objectiveInput = el("input", "input");
        objectiveInput.placeholder = "Objective (optional)...";
        const addBtn = el("button", "btn btn-primary", "Create Project");
        addBtn.type = "submit";
        form.append(nameInput, objectiveInput, addBtn);

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const name = nameInput.value.trim();
            if (!name) {
                return;
            }
            try {
                await api.createProject({ name, objective: objectiveInput.value.trim() });
                this.showToast("Project created.");
                await this._renderProjects();
            } catch (err) {
                this.showToast(err.message, "error");
            }
        });

        const list = el("div", null);
        list.style.display = "flex";
        list.style.flexDirection = "column";
        list.style.gap = "10px";

        if (projects.length === 0) {
            list.appendChild(el("div", "empty-state", "No project workspaces yet."));
        } else {
            for (const project of projects) {
                const decisions = await api.listProjectDecisions(project.id);
                const card = el("article", "card");
                const top = el("div", "card-row");
                top.appendChild(el("span", "card-title", project.name));
                const deleteBtn = el("button", "btn btn-small btn-danger", "Delete");
                deleteBtn.addEventListener("click", async () => {
                    try {
                        await api.deleteProject(project.id);
                        await this._renderProjects();
                    } catch (err) {
                        this.showToast(err.message, "error");
                    }
                });
                top.appendChild(deleteBtn);
                card.appendChild(top);

                if (project.objective) {
                    card.appendChild(el("p", "card-meta", project.objective));
                }

                if (decisions.length > 0) {
                    const ul = el("ul", "decision-list");
                    decisions.forEach((d) => ul.appendChild(el("li", null, d.decision)));
                    card.appendChild(ul);
                }

                const decRow = el("form", "form-row");
                const decInput = el("input", "input");
                decInput.placeholder = "Record key decision...";
                const decBtn = el("button", "btn btn-small", "Save");
                decBtn.type = "submit";
                decBtn.style.flex = "0 0 auto";
                decRow.append(decInput, decBtn);
                decRow.addEventListener("submit", async (event) => {
                    event.preventDefault();
                    const text = decInput.value.trim();
                    if (!text) {
                        return;
                    }
                    try {
                        await api.addProjectDecision(project.id, text);
                        await this._renderProjects();
                    } catch (err) {
                        this.showToast(err.message, "error");
                    }
                });

                card.appendChild(decRow);
                list.appendChild(card);
            }
        }

        this.panelContent.replaceChildren(header, form, list);
    }

    // ------------------------------------------
    // Reminders
    // ------------------------------------------
    async _renderReminders() {
        const [reminders, tasks] = await Promise.all([
            api.listReminders(),
            api.listTasks(),
        ]);

        const header = el("div", "section-header");
        header.appendChild(el("h2", "section-title", `Reminders (${reminders.length})`));

        const form = document.createElement("form");
        form.className = "form-grid";
        const titleInput = el("input", "input");
        titleInput.placeholder = "Reminder title...";

        const row = el("div", "form-row");
        const dtInput = el("input", "input");
        dtInput.type = "datetime-local";
        const taskSelect = el("select", "select");
        const noTask = el("option", null, "No linked task");
        noTask.value = "";
        taskSelect.appendChild(noTask);
        tasks.forEach((task) => {
            const opt = el("option", null, task.title);
            opt.value = task.id;
            taskSelect.appendChild(opt);
        });
        row.append(dtInput, taskSelect);

        const addBtn = el("button", "btn btn-primary", "Add Reminder");
        addBtn.type = "submit";
        form.append(titleInput, row, addBtn);

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const title = titleInput.value.trim();
            if (!title || !dtInput.value) {
                this.showToast("Title and date/time are required.", "error");
                return;
            }
            try {
                await api.createReminder({
                    title,
                    remind_at: new Date(dtInput.value).toISOString(),
                    task_id: taskSelect.value || null,
                });
                this.showToast("Reminder scheduled.");
                await this._renderReminders();
            } catch (err) {
                this.showToast(err.message, "error");
            }
        });

        const list = el("div", null);
        list.style.display = "flex";
        list.style.flexDirection = "column";
        list.style.gap = "10px";

        if (reminders.length === 0) {
            list.appendChild(el("div", "empty-state", "No reminders scheduled."));
        } else {
            reminders.forEach((reminder) => {
                const isPast =
                    reminder.status === "pending" &&
                    new Date(reminder.remind_at).getTime() <= Date.now();
                const card = el("article", `card ${reminder.status === "dismissed" ? "done" : ""}`);
                const top = el("div", "card-row");
                top.appendChild(el("span", "card-title", reminder.title));

                const actions = el("div", "card-actions");
                if (reminder.status === "pending") {
                    const dismissBtn = el("button", "btn btn-small", "Dismiss");
                    dismissBtn.addEventListener("click", async () => {
                        try {
                            await api.updateReminder(reminder.id, { status: "dismissed" });
                            await this._renderReminders();
                        } catch (err) {
                            this.showToast(err.message, "error");
                        }
                    });
                    actions.appendChild(dismissBtn);
                }
                const delBtn = el("button", "btn btn-small btn-danger", "Delete");
                delBtn.addEventListener("click", async () => {
                    try {
                        await api.deleteReminder(reminder.id);
                        await this._renderReminders();
                    } catch (err) {
                        this.showToast(err.message, "error");
                    }
                });
                actions.appendChild(delBtn);
                top.appendChild(actions);

                const meta = el("div", "card-meta");
                meta.appendChild(
                    el(
                        "span",
                        `pill ${isPast ? "pill-warn" : "pill-info"}`,
                        isPast ? "Due now" : reminder.status
                    )
                );
                meta.appendChild(el("span", null, new Date(reminder.remind_at).toLocaleString()));
                card.append(top, meta);
                list.appendChild(card);
            });
        }

        this.panelContent.replaceChildren(header, form, list);
    }

    // ------------------------------------------
    // Memories
    // ------------------------------------------
    async _renderMemories() {
        const memories = await api.listMemories(this.memorySearch);

        const header = el("div", "section-header");
        header.appendChild(el("h2", "section-title", `Memories (${memories.length})`));
        const clearBtn = el("button", "btn btn-small btn-danger", "Clear All");
        clearBtn.addEventListener("click", async () => {
            if (!window.confirm("Clear all persistent memories?")) {
                return;
            }
            try {
                await api.clearMemories();
                this.showToast("Persistent memory cleared.");
                await this._renderMemories();
            } catch (err) {
                this.showToast(err.message, "error");
            }
        });
        header.appendChild(clearBtn);

        const searchRow = el("form", "form-row");
        const searchInput = el("input", "input");
        searchInput.placeholder = "Search memories...";
        searchInput.value = this.memorySearch;
        const searchBtn = el("button", "btn", "Search");
        searchBtn.type = "submit";
        searchBtn.style.flex = "0 0 auto";
        searchRow.append(searchInput, searchBtn);
        searchRow.addEventListener("submit", async (event) => {
            event.preventDefault();
            this.memorySearch = searchInput.value;
            await this._renderMemories();
        });

        const form = document.createElement("form");
        form.className = "form-grid";
        const contentInput = el("input", "input");
        contentInput.placeholder = "Save a persistent memory...";
        const reasonInput = el("input", "input");
        reasonInput.placeholder = "Why save this? (optional)";
        const bottomRow = el("div", "form-row");
        const sensLabel = el("label", "checkbox-label");
        const sensCheck = document.createElement("input");
        sensCheck.type = "checkbox";
        sensLabel.append(sensCheck, document.createTextNode("Sensitive (require approval)"));
        const addBtn = el("button", "btn btn-primary", "Save Memory");
        addBtn.type = "submit";
        addBtn.style.flex = "0 0 auto";
        bottomRow.append(sensLabel, addBtn);
        form.append(contentInput, reasonInput, bottomRow);

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const content = contentInput.value.trim();
            if (!content) {
                return;
            }
            try {
                await api.createMemory({
                    content,
                    reason: reasonInput.value.trim(),
                    is_sensitive: sensCheck.checked,
                });
                this.showToast("Memory saved.");
                await this._renderMemories();
            } catch (err) {
                this.showToast(err.message, "error");
            }
        });

        const list = el("div", null);
        list.style.display = "flex";
        list.style.flexDirection = "column";
        list.style.gap = "10px";

        if (memories.length === 0) {
            list.appendChild(el("div", "empty-state", "No memories stored."));
        } else {
            memories.forEach((memory) => {
                const card = el("article", "card");
                const top = el("div", "card-row");
                top.appendChild(el("span", "card-title", memory.content));

                const actions = el("div", "card-actions");
                if (!memory.permission_granted) {
                    const approveBtn = el("button", "btn btn-small btn-primary", "Approve");
                    approveBtn.addEventListener("click", async () => {
                        try {
                            await api.updateMemory(memory.id, { permission_granted: true });
                            await this._renderMemories();
                        } catch (err) {
                            this.showToast(err.message, "error");
                        }
                    });
                    actions.appendChild(approveBtn);
                }
                const delBtn = el("button", "btn btn-small btn-danger", "Delete");
                delBtn.addEventListener("click", async () => {
                    try {
                        await api.deleteMemory(memory.id);
                        await this._renderMemories();
                    } catch (err) {
                        this.showToast(err.message, "error");
                    }
                });
                actions.appendChild(delBtn);
                top.appendChild(actions);

                const meta = el("div", "card-meta");
                meta.appendChild(el("span", "pill pill-info", memory.category));
                meta.appendChild(
                    el(
                        "span",
                        `pill ${memory.permission_granted ? "pill-online" : "pill-warn"}`,
                        memory.permission_granted ? "Approved" : "Needs approval"
                    )
                );
                if (memory.reason) {
                    meta.appendChild(el("span", null, memory.reason));
                }
                card.append(top, meta);
                list.appendChild(card);
            });
        }

        this.panelContent.replaceChildren(header, searchRow, form, list);
    }

    // ------------------------------------------
    // Settings
    // ------------------------------------------
    async _renderSettings() {
        const [settings, behaviour] = await Promise.all([
            api.listSettings(),
            api.getBehaviourStatus(),
        ]);
        this.setQuietModeUI(behaviour.quiet_mode);

        const header = el("div", "section-header");
        header.appendChild(el("h2", "section-title", "Settings"));

        const aiCard = document.createElement("form");
        aiCard.className = "form-grid";
        aiCard.appendChild(el("span", "card-title", "Local AI (Ollama)"));

        const urlInput = el("input", "input");
        urlInput.placeholder = "http://127.0.0.1:11434";
        urlInput.value = settings["ai.ollama.base_url"] || "http://127.0.0.1:11434";

        const modelInput = el("input", "input");
        modelInput.placeholder = "llama3.2";
        modelInput.value = settings["ai.ollama.model"] || "llama3.2";

        const saveBtn = el("button", "btn btn-primary", "Save AI Settings");
        saveBtn.type = "submit";
        aiCard.append(urlInput, modelInput, saveBtn);
        aiCard.addEventListener("submit", async (event) => {
            event.preventDefault();
            try {
                await api.setSetting("ai.ollama.base_url", urlInput.value.trim());
                await api.setSetting("ai.ollama.model", modelInput.value.trim());
                this.showToast("AI settings saved (restart backend to apply).");
            } catch (err) {
                this.showToast(err.message, "error");
            }
        });

        const behaviourCard = el("div", "card");
        behaviourCard.appendChild(el("span", "card-title", "Personality & Behaviour"));
        behaviourCard.appendChild(
            el(
                "p",
                "card-meta",
                `Learned adaptations: ${Object.keys(behaviour.adaptations).length}`
            )
        );
        const resetBtn = el("button", "btn btn-danger", "Reset Learned Adaptations");
        resetBtn.addEventListener("click", async () => {
            try {
                await api.resetAdaptations();
                this.showToast("Adaptations reset. App settings preserved.");
                await this._renderSettings();
            } catch (err) {
                this.showToast(err.message, "error");
            }
        });
        behaviourCard.appendChild(resetBtn);

        const themeCard = el("div", "card");
        themeCard.appendChild(el("span", "card-title", "Theme"));
        themeCard.appendChild(
            el("p", "card-meta", "Navy Blue (#0B162C) + Yellow (#FFD43B) with Sky & Emerald status accents.")
        );

        this.panelContent.replaceChildren(header, aiCard, behaviourCard, themeCard);
    }
}
