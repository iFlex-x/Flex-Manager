
/* =========================================================
   FLEX MANAGER
   Main application logic
   Technologies: JavaScript, LocalStorage, Chart.js, Lucide
========================================================= */


/* =========================================================
   1. CONFIGURATION & INITIAL DATA
========================================================= */

const STORAGE_KEY = "flexManagerWorkspaceV1";

const initialState = {
    tools: [
        {
            id: 1,
            name: "Antigravity",
            short: "A",
            category: "AI IDE",
            description: "Agent-first development environment for building software.",
            status: "Connected",
            color: "#8c7cff",
            usage: 72
        },
        {
            id: 2,
            name: "Cursor",
            short: "C",
            category: "AI Code Editor",
            description: "AI-powered code editor with intelligent code assistance.",
            status: "Connected",
            color: "#62a8ff",
            usage: 64
        },
        {
            id: 3,
            name: "Visual Studio Code",
            short: "VS",
            category: "Code Editor",
            description: "Extensible source code editor for modern development.",
            status: "Connected",
            color: "#4c9fe8",
            usage: 41
        },
        {
            id: 4,
            name: "GitHub Copilot",
            short: "GH",
            category: "AI Assistant",
            description: "AI pair programmer for code suggestions and chat.",
            status: "Available",
            color: "#a78bfa",
            usage: 28
        }
    ],

    accounts: [
        {
            id: 1,
            name: "Personal workspace",
            email: "jordan.dev@example.com",
            tool: "Antigravity",
            type: "Personal",
            status: "Active",
            lastUsed: "Today",
            initials: "PW"
        },
        {
            id: 2,
            name: "Main development",
            email: "jordan.cursor@example.com",
            tool: "Cursor",
            type: "Personal",
            status: "Active",
            lastUsed: "Yesterday",
            initials: "MD"
        },
        {
            id: 3,
            name: "University project",
            email: "student.team@example.com",
            tool: "Visual Studio Code",
            type: "Academic",
            status: "Active",
            lastUsed: "Nov 28, 2026",
            initials: "UP"
        }
    ],

    activities: [
        {
            id: 1,
            title: "Workspace initialized",
            detail: "Your Flex Manager demo workspace is ready.",
            time: "Just now",
            icon: "sparkles"
        },
        {
            id: 2,
            title: "Profile connected",
            detail: "Personal workspace · Antigravity",
            time: "2 hours ago",
            icon: "user-check"
        },
        {
            id: 3,
            title: "Usage data refreshed",
            detail: "Sample usage metrics were updated.",
            time: "Yesterday",
            icon: "refresh-cw"
        },
        {
            id: 4,
            title: "Tool added",
            detail: "Visual Studio Code was added to your workspace.",
            time: "Nov 27, 2026",
            icon: "blocks"
        }
    ],

    workspaceName: "Personal workspace",
    notifications: true,

    workspaces: [],
    activeWorkspaceId: "ws-personal"

};


/* =========================================================
   2. APPLICATION STATE
========================================================= */

let state = loadState();

let currentFilter = "all";
let modalMode = "";
let editingId = null;

let overviewChart = null;
let usageChart = null;


/* =========================================================
   3. DOM HELPERS
========================================================= */

const $ = (selector) => document.querySelector(selector);

const $$ = (selector) => document.querySelectorAll(selector);

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

function icon(name) {
    return `<i data-lucide="${escapeHTML(name)}"></i>`;
}

function refreshIcons() {
    if (window.lucide) {
        lucide.createIcons();
    }
}

function createId() {
    return Date.now() + Math.floor(Math.random() * 1000);
}


/* =========================================================
   4. LOCAL STORAGE & STATE MANAGEMENT
========================================================= */

function loadState() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
            return structuredClone(initialState);
        }

        const savedState = JSON.parse(savedData);

        return {
            ...structuredClone(initialState),
            ...savedState
        };

    } catch (error) {
        console.error("Could not load saved data:", error);
        return structuredClone(initialState);
    }
}


function initializeWorkspaces() {
    if (!Array.isArray(state.workspaces) || state.workspaces.length === 0) {
        state.workspaces = [
            {
                id: "ws-personal",
                name: state.workspaceName || "Personal workspace",
                tools: state.tools || [],
                accounts: state.accounts || []
            }
        ];
    }

    state.workspaces = state.workspaces.map((workspace) => ({
        ...workspace,
        tools: Array.isArray(workspace.tools) ? workspace.tools : [],
        accounts: Array.isArray(workspace.accounts) ? workspace.accounts : []
    }));

    const activeWorkspace = state.workspaces.find(
        workspace => workspace.id === state.activeWorkspaceId
    );

    if (!activeWorkspace) {
        state.activeWorkspaceId = state.workspaces[0].id;
    }

    const currentWorkspace = getActiveWorkspace();

    state.tools = currentWorkspace.tools;
    state.accounts = currentWorkspace.accounts;
    state.workspaceName = currentWorkspace.name;
}


function getActiveWorkspace() {
    return state.workspaces.find(
        workspace => workspace.id === state.activeWorkspaceId
    );
}


function saveState() {
    const activeWorkspace = getActiveWorkspace();

    if (activeWorkspace) {
        activeWorkspace.name = state.workspaceName;
        activeWorkspace.tools = state.tools;
        activeWorkspace.accounts = state.accounts;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}


initializeWorkspaces();


/* =========================================================
   5. NOTIFICATIONS & ACTIVITY LOG
========================================================= */

function showToast(message, type = "success") {
    if (!state.notifications) return;

    const container = $("#toast-container");

    if (!container) return;

    const toast = document.createElement("div");

    toast.className = "toast";

    const iconName = type === "error" ? "alert-circle" : "check-circle";

    toast.innerHTML = `
        ${icon(iconName)}
        <span>${escapeHTML(message)}</span>
    `;

    container.appendChild(toast);

    refreshIcons();

    setTimeout(() => {
        toast.remove();
    }, 3500);
}


function addActivity(title, detail, iconName = "activity") {
    state.activities.unshift({
        id: createId(),
        title,
        detail,
        time: "Just now",
        icon: iconName
    });

    state.activities = state.activities.slice(0, 100);

    saveState();
}


/* =========================================================
   6. NAVIGATION
========================================================= */

const pageLabels = {
    dashboard: "Overview",
    tools: "Tool Manager",
    accounts: "Accounts",
    workspaces: "Workspaces",
    usage: "Usage Monitor",
    activity: "Activity Log",
    backup: "Backup & Restore",
    settings: "Settings"
};


function navigate(page) {
    if (!pageLabels[page]) return;

    $$(".page").forEach(section => {
        section.classList.remove("active");
    });

    $$(".nav-item[data-page]").forEach(button => {
        button.classList.remove("active");
    });

    const targetPage = $(`#page-${page}`);
    const targetButton = $(`.nav-item[data-page="${page}"]`);

    if (!targetPage) return;

    targetPage.classList.add("active");

    if (targetButton) {
        targetButton.classList.add("active");
    }

    const breadcrumb = $("#breadcrumb-current");

    if (breadcrumb) {
        breadcrumb.textContent = pageLabels[page];
    }

    $("#sidebar")?.classList.remove("open");

    if (page === "usage") {
        drawUsageChart();
    }

    if (page === "dashboard") {
        drawOverviewChart();
    }

    refreshIcons();
}


/* =========================================================
   7. DASHBOARD
========================================================= */

function renderStats() {
    const connectedTools = state.tools.filter(
        tool => tool.status === "Connected"
    ).length;

    $("#stat-tools").textContent = String(connectedTools).padStart(2, "0");

    $("#stat-accounts").textContent = String(
        state.accounts.length
    ).padStart(2, "0");

    $("#nav-tool-count").textContent = state.tools.length;
}


function renderDashboardTools() {
    const container = $("#dashboard-tools");

    if (!container) return;

    if (state.tools.length === 0) {
        container.innerHTML = `
            <p class="empty-message">No tools added yet.</p>
        `;
        return;
    }

    container.innerHTML = state.tools.slice(0, 5).map(tool => `
        <div class="compact-tool">
            <div class="tool-logo" style="color:${escapeHTML(tool.color)}">
                ${escapeHTML(tool.short)}
            </div>

            <div class="compact-tool-info">
                <strong>${escapeHTML(tool.name)}</strong>
                <small>${escapeHTML(tool.category)}</small>
            </div>

            <span class="status-text">
                <i class="status-dot ${tool.status !== "Connected" ? "off" : ""}"></i>
                ${escapeHTML(tool.status)}
            </span>
        </div>
    `).join("");
}


function renderDashboard() {
    renderStats();
    renderDashboardTools();

    const activityContainer = $("#dashboard-activity");

    if (activityContainer) {
        activityContainer.innerHTML = state.activities
            .slice(0, 4)
            .map(activityHTML)
            .join("");
    }

    const quotaContainer = $("#quota-snapshot");

    if (quotaContainer) {
        quotaContainer.innerHTML = state.tools
            .slice(0, 4)
            .map(quotaHTML)
            .join("");
    }

    drawOverviewChart();
}


/* =========================================================
   8. TOOLS
========================================================= */

function toolLogo(tool) {
    return `
        <div class="tool-logo" style="color:${escapeHTML(tool.color)}">
            ${escapeHTML(tool.short)}
        </div>
    `;
}


function renderTools() {
    const container = $("#tool-grid");

    if (!container) return;

    const searchTerm = ($("#tool-search")?.value || "").toLowerCase();

    const filteredTools = state.tools.filter(tool => {
        const matchesSearch =
            tool.name.toLowerCase().includes(searchTerm) ||
            tool.category.toLowerCase().includes(searchTerm);

        const matchesFilter =
            currentFilter === "all" ||
            tool.status === currentFilter;

        return matchesSearch && matchesFilter;
    });

    if (filteredTools.length === 0) {
        container.innerHTML = `
            <div class="panel">
                <p>No tools found.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredTools.map(tool => `
        <article class="tool-card">
            <div class="tool-card-top">
                ${toolLogo(tool)}

                <span class="badge-status ${
                    tool.status === "Available" ? "available" : ""
                }">
                    ${escapeHTML(tool.status)}
                </span>
            </div>

            <h3>${escapeHTML(tool.name)}</h3>

            <p>${escapeHTML(tool.description)}</p>

            <div class="tool-card-bottom">
                <span class="tool-category">
                    ${escapeHTML(tool.category)}
                </span>

                <div>
                    <button class="mini-action"
                        data-tool-action="toggle"
                        data-id="${tool.id}">
                        ${tool.status === "Connected" ? "Disconnect" : "Connect"}
                    </button>

                    <button class="mini-action"
                        data-tool-action="edit"
                        data-id="${tool.id}">
                        Edit
                    </button>

                    <button class="mini-action"
                        data-tool-action="delete"
                        data-id="${tool.id}">
                        Delete
                    </button>
                </div>
            </div>
        </article>
    `).join("");

    refreshIcons();
}


function saveTool(formData) {
    const toolData = {
        name: formData.get("name").trim(),
        short: formData.get("short").trim().toUpperCase(),
        category: formData.get("category").trim(),
        description: formData.get("description").trim(),
        status: formData.get("status"),
        color: formData.get("color") || "#8c7cff",
        usage: 0
    };

    if (!toolData.name || !toolData.category) {
        showToast("Please complete the required fields.", "error");
        return;
    }

    if (modalMode === "edit-tool") {
        const index = state.tools.findIndex(
            tool => tool.id === editingId
        );

        if (index === -1) return;

        state.tools[index] = {
            ...state.tools[index],
            ...toolData
        };

        addActivity("Tool updated", toolData.name, "edit");

    } else {
        state.tools.push({
            id: createId(),
            ...toolData
        });

        addActivity("Tool added", toolData.name, "blocks");
    }

    saveState();
    closeModal();
    renderAll();
    showToast("Tool saved successfully.");
}


function toggleTool(id) {
    const tool = state.tools.find(item => item.id === id);

    if (!tool) return;

    tool.status = tool.status === "Connected"
        ? "Available"
        : "Connected";

    addActivity(
        tool.status === "Connected" ? "Tool connected" : "Tool disconnected",
        tool.name,
        "plug"
    );

    saveState();
    renderAll();
}


function deleteTool(id) {
    const tool = state.tools.find(item => item.id === id);

    if (!tool) return;

    if (!confirm(`Delete ${tool.name}?`)) return;

    state.tools = state.tools.filter(item => item.id !== id);

    addActivity("Tool removed", tool.name, "trash-2");

    saveState();
    renderAll();

    showToast("Tool deleted.");
}


/* =========================================================
   9. ACCOUNTS & PROFILES
========================================================= */

function renderAccounts() {
    const table = $("#account-table");

    if (!table) return;

    const searchTerm = ($("#account-search")?.value || "").toLowerCase();

    const accounts = state.accounts.filter(account =>
        account.name.toLowerCase().includes(searchTerm) ||
        account.email.toLowerCase().includes(searchTerm) ||
        account.tool.toLowerCase().includes(searchTerm)
    );

    $("#account-subtitle").textContent =
        `${state.accounts.length} profiles configured`;

    if (accounts.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="6">No profiles found.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = accounts.map(account => `
        <tr>
            <td>
                <div class="profile-cell">
                    <div class="profile-avatar">
                        ${escapeHTML(account.initials)}
                    </div>

                    <div>
                        <strong>${escapeHTML(account.name)}</strong>
                        <small>${escapeHTML(account.email)}</small>
                    </div>
                </div>
            </td>

            <td>${escapeHTML(account.tool)}</td>
            <td>${escapeHTML(account.type)}</td>

            <td>
                <span class="table-status ${
                    account.status !== "Active" ? "paused" : ""
                }">
                    ${escapeHTML(account.status)}
                </span>
            </td>

            <td>${escapeHTML(account.lastUsed)}</td>

            <td>
                <button class="mini-action"
                    data-account-action="edit"
                    data-id="${account.id}">
                    Edit
                </button>

                <button class="mini-action"
                    data-account-action="delete"
                    data-id="${account.id}">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}


function saveAccount(formData) {
    const name = formData.get("name").trim();
    const email = formData.get("email").trim();

    if (!name || !email) {
        showToast("Please complete the required fields.", "error");
        return;
    }

    const accountData = {
        name,
        email,
        tool: formData.get("tool"),
        type: formData.get("type"),
        status: formData.get("status"),
        lastUsed: "Today",
        initials: name
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part[0])
            .join("")
            .toUpperCase()
    };

    if (modalMode === "edit-account") {
        const index = state.accounts.findIndex(
            account => account.id === editingId
        );

        if (index === -1) return;

        state.accounts[index] = {
            ...state.accounts[index],
            ...accountData
        };

        addActivity("Profile updated", name, "user-round");

    } else {
        state.accounts.push({
            id: createId(),
            ...accountData
        });

        addActivity("Profile added", name, "user-plus");
    }

    saveState();
    closeModal();
    renderAll();

    showToast("Profile saved successfully.");
}


function deleteAccount(id) {
    const account = state.accounts.find(item => item.id === id);

    if (!account) return;

    if (!confirm(`Delete profile "${account.name}"?`)) return;

    state.accounts = state.accounts.filter(item => item.id !== id);

    addActivity("Profile removed", account.name, "user-minus");

    saveState();
    renderAll();

    showToast("Profile deleted.");
}


/* =========================================================
   10. USAGE & QUOTA
========================================================= */

function quotaHTML(tool) {
    return `
        <div>
            <div class="quota-row-top">
                <strong>${escapeHTML(tool.name)}</strong>
                <span>${tool.usage}%</span>
            </div>

            <div class="progress">
                <span style="width:${Math.min(100, Math.max(0, tool.usage))}%"></span>
            </div>
        </div>
    `;
}


function renderUsage() {
    const container = $("#usage-quota-list");

    if (!container) return;

    if (state.tools.length === 0) {
        container.innerHTML = "<p>No tools available.</p>";
        return;
    }

    container.innerHTML = state.tools.map(tool => `
        <div class="quota-detail-item">
            <div class="quota-row-top">
                <strong>${escapeHTML(tool.name)}</strong>
                <span>${tool.usage}% used</span>
            </div>

            <div class="progress">
                <span style="width:${Math.min(100, Math.max(0, tool.usage))}%"></span>
            </div>

            <small>Illustrative monthly usage estimate</small>
        </div>
    `).join("");
}


/* =========================================================
   11. ACTIVITY LOG
========================================================= */

function activityHTML(activity) {
    return `
        <div class="activity-item">
            <div class="activity-icon">
                ${icon(activity.icon || "activity")}
            </div>

            <div class="activity-copy">
                <strong>${escapeHTML(activity.title)}</strong>
                <p>${escapeHTML(activity.detail)}</p>
            </div>

            <time>${escapeHTML(activity.time)}</time>
        </div>
    `;
}


function renderActivity() {
    const container = $("#full-activity");

    if (!container) return;

    if (state.activities.length === 0) {
        container.innerHTML = "<p>No activity recorded.</p>";
        return;
    }

    container.innerHTML = state.activities
        .map(activityHTML)
        .join("");
}


/* =========================================================
   12. CHARTS
========================================================= */

function chartConfig(labels, firstData, secondData) {
    return {
        type: "line",

        data: {
            labels,

            datasets: [
                {
                    label: "AI requests",
                    data: firstData,
                    borderColor: "#9685ff",
                    backgroundColor: "rgba(150,133,255,0.10)",
                    tension: 0.4,
                    fill: true
                },
                {
                    label: "Code completions",
                    data: secondData,
                    borderColor: "#55a9ff",
                    backgroundColor: "rgba(85,169,255,0.05)",
                    tension: 0.4,
                    fill: true
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: "#8992a5",
                        font: {
                            size: 9
                        }
                    }
                },

                y: {
                    beginAtZero: true,
                    grid: {
                        color: "#252c3a"
                    },
                    ticks: {
                        color: "#8992a5",
                        font: {
                            size: 9
                        }
                    }
                }
            }
        }
    };
}


function drawOverviewChart() {
    const canvas = $("#overviewChart");

    if (!canvas || !window.Chart) return;

    const labels = [
        "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"
    ];

    if (overviewChart) {
        overviewChart.destroy();
    }

    overviewChart = new Chart(
        canvas,
        chartConfig(
            labels,
            [42, 58, 49, 75, 62, 88, 70],
            [25, 38, 31, 52, 45, 63, 54]
        )
    );
}


function drawUsageChart() {
    const canvas = $("#usageChart");

    if (!canvas || !window.Chart) return;

    const labels = Array.from(
        { length: 30 },
        (_, index) => `Day ${index + 1}`
    );

    const requests = Array.from(
        { length: 30 },
        () => Math.floor(Math.random() * 60) + 30
    );

    const completions = Array.from(
        { length: 30 },
        () => Math.floor(Math.random() * 40) + 15
    );

    if (usageChart) {
        usageChart.destroy();
    }

    usageChart = new Chart(
        canvas,
        chartConfig(labels, requests, completions)
    );
}


/* =========================================================
   13. MODAL SYSTEM
========================================================= */

function openModal(mode, item = null) {
    modalMode = mode;
    editingId = item?.id ?? null;

    const title = $("#modal-title");
    const fields = $("#modal-fields");
    const submit = $("#modal-submit");

    if (!title || !fields || !submit) return;

    const isTool = mode.includes("tool");

    title.textContent = mode.startsWith("edit")
        ? (isTool ? "Edit tool" : "Edit profile")
        : (isTool ? "Add a tool" : "Add profile");

    submit.innerHTML = `Save changes ${icon("arrow-right")}`;

    if (isTool) {
        fields.innerHTML = `
            <div class="form-field">
                <label for="field-name">Tool name</label>
                <input id="field-name" name="name" required
                    value="${escapeHTML(item?.name || "")}"
                    placeholder="e.g. Cursor">
            </div>

            <div class="form-field">
                <label for="field-short">Short name</label>
                <input id="field-short" name="short" required maxlength="3"
                    value="${escapeHTML(item?.short || "")}"
                    placeholder="e.g. CU">
            </div>

            <div class="form-field">
                <label for="field-category">Category</label>
                <input
                  id="field-category"
                  name="category"
                  list="category-options"
                  required
                  value="${escapeHTML(item?.category || "")}"
                  placeholder="Select or type a category"
              >

              <datalist id="category-options">
                  <option value="AI IDE"></option>
                  <option value="Code Editor"></option>
                  <option value="AI Coding Assistant"></option>
                  <option value="Code Completion"></option>
                  <option value="Terminal"></option>
                  <option value="Version Control"></option>
                  <option value="Developer Tool"></option>
                  <option value="Other"></option>
              </datalist>
          </div>

            <div class="form-field">
                <label for="field-description">Description</label>
                <input id="field-description" name="description"
                    value="${escapeHTML(item?.description || "")}"
                    placeholder="Short description">
            </div>

            <div class="form-field">
                <label for="field-status">Status</label>
                <select id="field-status" name="status">
                    <option value="Connected"
                        ${item?.status === "Connected" ? "selected" : ""}>
                        Connected
                    </option>

                    <option value="Available"
                        ${item?.status === "Available" ? "selected" : ""}>
                        Available
                    </option>
                </select>
            </div>

            <div class="form-field">
                <label for="field-color">Tool color</label>
                <input id="field-color" name="color" type="color"
                    value="${escapeHTML(item?.color || "#8c7cff")}">
            </div>
        `;

    } else {
        const toolOptions = state.tools.map(tool => `
            <option value="${escapeHTML(tool.name)}"
                ${item?.tool === tool.name ? "selected" : ""}>
                ${escapeHTML(tool.name)}
            </option>
        `).join("");

        fields.innerHTML = `
            <div class="form-field">
                <label for="field-name">Profile name</label>
                <input id="field-name" name="name" required
                    value="${escapeHTML(item?.name || "")}"
                    placeholder="e.g. Personal workspace">
            </div>

            <div class="form-field">
                <label for="field-email">Email / Label</label>
                <input id="field-email" name="email" required
                    value="${escapeHTML(item?.email || "")}"
                    placeholder="e.g. user@example.com">
            </div>

            <div class="form-field">
                <label for="field-tool">Associated tool</label>
                <select id="field-tool" name="tool">
                    ${toolOptions}
                </select>
            </div>

            <div class="form-field">
                <label for="field-type">Profile type</label>
                <select id="field-type" name="type">
                    <option value="Personal"
                        ${item?.type === "Personal" ? "selected" : ""}>
                        Personal
                    </option>

                    <option value="Academic"
                        ${item?.type === "Academic" ? "selected" : ""}>
                        Academic
                    </option>

                    <option value="Team"
                        ${item?.type === "Team" ? "selected" : ""}>
                        Team
                    </option>
                </select>
            </div>

            <div class="form-field">
                <label for="field-status">Status</label>
                <select id="field-status" name="status">
                    <option value="Active"
                        ${item?.status === "Active" ? "selected" : ""}>
                        Active
                    </option>

                    <option value="Paused"
                        ${item?.status === "Paused" ? "selected" : ""}>
                        Paused
                    </option>
                </select>
            </div>

            <p class="form-hint">
                This is profile metadata only. Do not enter passwords,
                API keys or access tokens.
            </p>
        `;
    }

    $("#modal-backdrop").classList.add("open");

    refreshIcons();
}


function closeModal() {
    $("#modal-backdrop")?.classList.remove("open");

    $("#modal-form")?.reset();

    modalMode = "";
    editingId = null;
}


/* =========================================================
   14. WORKSPACE MANAGER
========================================================= */

function renderWorkspaces() {
    const container = $("#workspace-grid");

    if (!container) return;

    container.innerHTML = state.workspaces.map(workspace => {
        const isActive = workspace.id === state.activeWorkspaceId;

        return `
            <article class="tool-card">
                <div class="tool-card-top">
                    <div class="tool-logo">
                        ${icon("briefcase-business")}
                    </div>

                    <span class="badge-status ${
                        isActive ? "" : "available"
                    }">
                        ${isActive ? "Active" : "Inactive"}
                    </span>
                </div>

                <h3>${escapeHTML(workspace.name)}</h3>

                <p>
                    ${workspace.tools.length} tools ·
                    ${workspace.accounts.length} profiles
                </p>

                <div class="tool-card-bottom">
                    <span class="tool-category">Workspace</span>

                    <div>
                        ${
                            !isActive
                                ? `<button class="mini-action"
                                    data-workspace-action="switch"
                                    data-id="${escapeHTML(workspace.id)}">
                                    Open
                                  </button>`
                                : ""
                        }

                        ${
                            state.workspaces.length > 1
                                ? `<button class="mini-action"
                                    data-workspace-action="delete"
                                    data-id="${escapeHTML(workspace.id)}">
                                    Delete
                                  </button>`
                                : ""
                        }
                    </div>
                </div>
            </article>
        `;
    }).join("");

    refreshIcons();
}


function createWorkspace() {
    const input = $("#new-workspace-name");

    const name = input?.value.trim();

    if (!name) {
        showToast("Enter a workspace name.", "error");
        return;
    }

    const exists = state.workspaces.some(
        workspace => workspace.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        showToast("A workspace with this name already exists.", "error");
        return;
    }

    const workspace = {
        id: `ws-${createId()}`,
        name,
        tools: [],
        accounts: []
    };

    state.workspaces.push(workspace);

    addActivity("Workspace created", name, "briefcase-business");

    input.value = "";

    saveState();
    renderAll();

    showToast("Workspace created.");
}


function switchWorkspace(id) {
    const target = state.workspaces.find(
        workspace => workspace.id === id
    );

    if (!target) return;

    saveState();

    state.activeWorkspaceId = target.id;
    state.workspaceName = target.name;
    state.tools = target.tools;
    state.accounts = target.accounts;

    addActivity("Workspace switched", target.name, "repeat");

    saveState();
    renderAll();
    navigate("dashboard");

    showToast(`Switched to ${target.name}.`);
}


function deleteWorkspace(id) {
    if (state.workspaces.length <= 1) {
        showToast("At least one workspace must remain.", "error");
        return;
    }

    const workspace = state.workspaces.find(
        item => item.id === id
    );

    if (!workspace) return;

    if (!confirm(`Delete workspace "${workspace.name}"?`)) return;

    const wasActive = workspace.id === state.activeWorkspaceId;

    state.workspaces = state.workspaces.filter(
        item => item.id !== id
    );

    if (wasActive) {
        const nextWorkspace = state.workspaces[0];

        state.activeWorkspaceId = nextWorkspace.id;
        state.workspaceName = nextWorkspace.name;
        state.tools = nextWorkspace.tools;
        state.accounts = nextWorkspace.accounts;
    }

    addActivity("Workspace deleted", workspace.name, "trash-2");

    saveState();
    renderAll();

    if (wasActive) {
        navigate("dashboard");
    }

    showToast("Workspace deleted.");
}


/* =========================================================
   15. BACKUP & RESTORE
========================================================= */

function exportBackup() {
    saveState();

    const backup = {
        application: "Flex Manager",
        version: "1.0.0",
        exportedAt: new Date().toISOString(),
        data: state
    };

    const file = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;
    link.download = "flex-manager-backup.json";

    link.click();

    URL.revokeObjectURL(url);

    addActivity("Backup exported", "Workspace data exported.", "download");

    saveState();

    showToast("Backup downloaded.");
}


function restoreBackup(file) {
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
        showToast("File is larger than 2 MB.", "error");
        return;
    }

    const reader = new FileReader();

    reader.onload = event => {
        try {
            const backup = JSON.parse(event.target.result);

            const importedState = backup.data || backup;

            if (
                !Array.isArray(importedState.tools) &&
                !Array.isArray(importedState.workspaces)
            ) {
                throw new Error("Invalid backup format.");
            }

            if (!confirm(
                "Restore this backup? Current workspace data will be replaced."
            )) {
                return;
            }

            state = {
                ...structuredClone(initialState),
                ...importedState
            };

            initializeWorkspaces();

            addActivity(
                "Backup restored",
                "Workspace data imported from backup.",
                "upload"
            );

            saveState();
            renderAll();
            navigate("dashboard");

            showToast("Backup restored successfully.");

        } catch (error) {
            console.error(error);
            showToast("Invalid or damaged backup file.", "error");
        }
    };

    reader.readAsText(file);
}


/* =========================================================
   16. SETTINGS
========================================================= */

function renderSettings() {
    const nameInput = $("#workspace-name");
    const notificationsInput = $("#notifications-toggle");

    if (nameInput) {
        nameInput.value = state.workspaceName;
    }

    if (notificationsInput) {
        notificationsInput.checked = state.notifications;
    }
}


function updateWorkspaceName() {
    const input = $("#workspace-name");

    const newName = input?.value.trim();

    if (!newName) {
        showToast("Workspace name cannot be empty.", "error");
        renderSettings();
        return;
    }

    state.workspaceName = newName;

    const workspace = getActiveWorkspace();

    if (workspace) {
        workspace.name = newName;
    }

    addActivity("Workspace renamed", newName, "edit");

    saveState();
    renderAll();

    showToast("Workspace name updated.");
}


function resetData() {
    if (!confirm(
        "Reset all Flex Manager demo data? This action cannot be undone."
    )) {
        return;
    }

    state = structuredClone(initialState);

    initializeWorkspaces();

    saveState();
    renderAll();
    navigate("dashboard");

    showToast("Demo data has been reset.");
}


/* =========================================================
   17. RENDER ALL PAGES
========================================================= */

function renderAll() {
    renderDashboard();
    renderTools();
    renderAccounts();
    renderUsage();
    renderActivity();
    renderWorkspaces();
    renderSettings();
    renderStats();

    refreshIcons();
}


/* =========================================================
   18. EVENT LISTENERS
========================================================= */

// Sidebar navigation
$$(".nav-item[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        navigate(button.dataset.page);
    });
});


// Navigation shortcuts
$$("[data-goto]").forEach(button => {
    button.addEventListener("click", () => {
        navigate(button.dataset.goto);
    });
});


// Add tool / profile buttons
$$('[data-action="add-tool"]').forEach(button => {
    button.addEventListener("click", () => {
        openModal("add-tool");
    });
});

$$('[data-action="add-account"]').forEach(button => {
    button.addEventListener("click", () => {
        openModal("add-account");
    });
});


// Tool search
$("#tool-search")?.addEventListener("input", renderTools);


// Account search
$("#account-search")?.addEventListener("input", renderAccounts);


// Tool filters
$$(".filter-tab").forEach(button => {
    button.addEventListener("click", () => {
        $$(".filter-tab").forEach(tab => {
            tab.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTools();
    });
});


// Tool actions
$("#tool-grid")?.addEventListener("click", event => {
    const button = event.target.closest("[data-tool-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.toolAction;

    const tool = state.tools.find(item => item.id === id);

    if (action === "toggle") {
        toggleTool(id);
    }

    if (action === "edit" && tool) {
        openModal("edit-tool", tool);
    }

    if (action === "delete") {
        deleteTool(id);
    }
});


// Account actions
$("#account-table")?.addEventListener("click", event => {
    const button = event.target.closest("[data-account-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.accountAction;

    const account = state.accounts.find(item => item.id === id);

    if (action === "edit" && account) {
        openModal("edit-account", account);
    }

    if (action === "delete") {
        deleteAccount(id);
    }
});


// Modal controls
$("#modal-close")?.addEventListener("click", closeModal);
$("#modal-cancel")?.addEventListener("click", closeModal);

$("#modal-backdrop")?.addEventListener("click", event => {
    if (event.target.id === "modal-backdrop") {
        closeModal();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeModal();
    }
});


// Modal form submission
$("#modal-form")?.addEventListener("submit", event => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    if (modalMode.includes("tool")) {
        saveTool(formData);
    }

    if (modalMode.includes("account")) {
        saveAccount(formData);
    }
});


// Workspace creation
$("#create-workspace")?.addEventListener("click", createWorkspace);

$("#new-workspace-name")?.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        createWorkspace();
    }
});


// Workspace actions
$("#workspace-grid")?.addEventListener("click", event => {
    const button = event.target.closest("[data-workspace-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.workspaceAction;

    if (action === "switch") {
        switchWorkspace(id);
    }

    if (action === "delete") {
        deleteWorkspace(id);
    }
});


// Backup export
$("#export-backup")?.addEventListener("click", exportBackup);


// Backup restore
$("#drop-zone")?.addEventListener("click", () => {
    $("#restore-file")?.click();
});

$("#restore-file")?.addEventListener("change", event => {
    restoreBackup(event.target.files[0]);
    event.target.value = "";
});


// Clear activity log
$("#clear-activity")?.addEventListener("click", () => {
    if (!confirm("Clear the activity log?")) return;

    state.activities = [];

    saveState();
    renderAll();

    showToast("Activity log cleared.");
});


// Workspace settings
$("#workspace-name")?.addEventListener("change", updateWorkspaceName);


// Notification settings
$("#notifications-toggle")?.addEventListener("change", event => {
    state.notifications = event.target.checked;

    saveState();

    showToast("Notification preference updated.");
});


// Reset demo data
$("#reset-data")?.addEventListener("click", resetData);


// Mobile sidebar
$("#mobile-menu")?.addEventListener("click", () => {
    $("#sidebar")?.classList.toggle("open");
});


// Dismiss prototype notice
$("#notice-dismiss")?.addEventListener("click", () => {
    $(".notice-bar")?.remove();
});


// Top notification button
$("#top-notifications")?.addEventListener("click", () => {
    navigate("activity");
});


/* =========================================================
   19. APPLICATION INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    initializeWorkspaces();
    renderAll();
    navigate("dashboard");
    refreshIcons();
});

// Initial render for scripts loaded at the end of body
renderAll();
