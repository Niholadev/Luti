export const API_BASE_URL = "http://127.0.0.1:8765";

async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
        ...options,
    });

    if (!response.ok) {
        let message = `Request failed (${response.status})`;
        try {
            const payload = await response.json();
            if (payload && payload.detail) {
                message = payload.detail;
            }
        } catch {
            // Keep generic error message when body is not JSON.
        }
        throw new Error(message);
    }

    return response.json();
}

export const api = {
    setCharacterState: (state) =>
        apiRequest("/character/state", {
            method: "POST",
            body: JSON.stringify({ state }),
        }),

    getBehaviourStatus: () => apiRequest("/behaviour/status"),
    setQuietMode: (enabled) =>
        apiRequest("/behaviour/quiet-mode", {
            method: "POST",
            body: JSON.stringify({ enabled }),
        }),
    resetAdaptations: () =>
        apiRequest("/behaviour/reset-adaptations", { method: "POST" }),

    getAiStatus: () => apiRequest("/ai/status"),
    sendChat: (message, history = []) =>
        apiRequest("/chat", {
            method: "POST",
            body: JSON.stringify({ message, history }),
        }),

    listTasks: () => apiRequest("/tasks"),
    createTask: (payload) =>
        apiRequest("/tasks", {
            method: "POST",
            body: JSON.stringify(payload),
        }),
    updateTask: (id, payload) =>
        apiRequest(`/tasks/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
        }),
    deleteTask: (id) =>
        apiRequest(`/tasks/${encodeURIComponent(id)}`, { method: "DELETE" }),

    listProjects: () => apiRequest("/projects"),
    createProject: (payload) =>
        apiRequest("/projects", {
            method: "POST",
            body: JSON.stringify(payload),
        }),
    deleteProject: (id) =>
        apiRequest(`/projects/${encodeURIComponent(id)}`, { method: "DELETE" }),
    listProjectDecisions: (projectId) =>
        apiRequest(`/projects/${encodeURIComponent(projectId)}/decisions`),
    addProjectDecision: (projectId, decision) =>
        apiRequest(`/projects/${encodeURIComponent(projectId)}/decisions`, {
            method: "POST",
            body: JSON.stringify({ decision }),
        }),

    listReminders: () => apiRequest("/reminders"),
    createReminder: (payload) =>
        apiRequest("/reminders", {
            method: "POST",
            body: JSON.stringify(payload),
        }),
    updateReminder: (id, payload) =>
        apiRequest(`/reminders/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
        }),
    deleteReminder: (id) =>
        apiRequest(`/reminders/${encodeURIComponent(id)}`, { method: "DELETE" }),

    listMemories: (query = "") => {
        const suffix = query.trim()
            ? `?q=${encodeURIComponent(query.trim())}`
            : "";
        return apiRequest(`/memories${suffix}`);
    },
    createMemory: (payload) =>
        apiRequest("/memories", {
            method: "POST",
            body: JSON.stringify(payload),
        }),
    updateMemory: (id, payload) =>
        apiRequest(`/memories/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
        }),
    deleteMemory: (id) =>
        apiRequest(`/memories/${encodeURIComponent(id)}`, { method: "DELETE" }),
    clearMemories: () => apiRequest("/memories", { method: "DELETE" }),

    listSettings: () => apiRequest("/settings"),
    setSetting: (key, value) =>
        apiRequest(`/settings/${encodeURIComponent(key)}`, {
            method: "PUT",
            body: JSON.stringify({ value }),
        }),
};
