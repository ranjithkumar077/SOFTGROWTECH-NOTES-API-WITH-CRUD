/* ==========================================
   FLOWNOTES - MODERN JAVASCRIPT STATE ENGINE
   ========================================== */

const api = "/api/notes";

// Local State
let allNotes = [];
let activeCategory = "Personal";
let activeEditCategory = "Personal";
let activeFilterCategory = "All";

// Elements Cache
const notesContainer = document.getElementById("notes-container");
const searchInput = document.getElementById("search-input");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const categoryPicker = document.getElementById("category-picker");

const editModal = document.getElementById("edit-modal");
const editIdInput = document.getElementById("edit-id");
const editTitleInput = document.getElementById("edit-title");
const editContentInput = document.getElementById("edit-content");
const editCategoryPicker = document.getElementById("edit-category-picker");

/* ==========================================
   FORM INTERACTION LOGIC
   ========================================== */

// Category Pill Selection (Creator Card)
if (categoryPicker) {
    categoryPicker.addEventListener("click", (e) => {
        const targetBtn = e.target.closest(".cat-pill");
        if (!targetBtn) return;
        
        // Remove active class from all pills in creator
        categoryPicker.querySelectorAll(".cat-pill").forEach(btn => btn.classList.remove("active"));
        
        // Add active class to clicked pill
        targetBtn.classList.add("active");
        activeCategory = targetBtn.dataset.cat;
    });
}

// Category Pill Selection (Edit Modal)
if (editCategoryPicker) {
    editCategoryPicker.addEventListener("click", (e) => {
        const targetBtn = e.target.closest(".cat-pill");
        if (!targetBtn) return;
        
        // Remove active class from all pills in editor
        editCategoryPicker.querySelectorAll(".cat-pill").forEach(btn => btn.classList.remove("active"));
        
        // Add active class to clicked pill
        targetBtn.classList.add("active");
        activeEditCategory = targetBtn.dataset.cat;
    });
}

/* ==========================================
   API OPERATIONS & STATE SYNC
   ========================================== */

// Fetch all notes
async function fetchNotes() {
    try {
        const response = await fetch(api);
        if (!response.ok) throw new Error("Failed to load notes from database");
        
        allNotes = await response.json();
        renderNotes(allNotes);
    } catch (error) {
        showToast(error.message, "error");
    }
}

// Add a new note
async function addNote() {
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    // Frontend validation
    if (!title) {
        showToast("Please enter a note title", "error");
        titleInput.focus();
        return;
    }
    if (!content) {
        showToast("Please write some note content", "error");
        contentInput.focus();
        return;
    }

    try {
        const response = await fetch(api, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                content,
                category: activeCategory
            })
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Failed to create note");

        // Clear Inputs
        titleInput.value = "";
        contentInput.value = "";
        
        // Reset category pill
        categoryPicker.querySelectorAll(".cat-pill").forEach(btn => {
            if (btn.dataset.cat === "Personal") {
                btn.classList.add("active");
                activeCategory = "Personal";
            } else {
                btn.classList.remove("active");
            }
        });

        showToast("Note created successfully!", "success");
        await fetchNotes(); // Re-fetch to synchronize and display
    } catch (error) {
        showToast(error.message, "error");
    }
}

// Delete note
async function deleteNote(id) {
    if (!confirm("Are you sure you want to delete this note?")) return;

    try {
        const response = await fetch(`${api}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Failed to delete note");

        showToast("Note deleted successfully", "success");
        await fetchNotes();
    } catch (error) {
        showToast(error.message, "error");
    }
}

/* ==========================================
   EDIT MODAL CONTROLS
   ========================================= */

function openEditModal(id, title, content, category) {
    editIdInput.value = id;
    editTitleInput.value = title;
    editContentInput.value = content;
    activeEditCategory = category || "Personal";

    // Set correct active category pill in modal
    editCategoryPicker.querySelectorAll(".cat-pill").forEach(btn => {
        if (btn.dataset.cat === activeEditCategory) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });

    editModal.classList.add("active");
    editTitleInput.focus();
}

function closeEditModal() {
    editModal.classList.remove("active");
}

async function submitEdit() {
    const id = editIdInput.value;
    const title = editTitleInput.value.trim();
    const content = editContentInput.value.trim();

    if (!title) {
        showToast("Note title cannot be empty", "error");
        editTitleInput.focus();
        return;
    }
    if (!content) {
        showToast("Note content cannot be empty", "error");
        editContentInput.focus();
        return;
    }

    try {
        const response = await fetch(`${api}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                content,
                category: activeEditCategory
            })
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Failed to update note");

        closeEditModal();
        showToast("Note updated successfully", "success");
        await fetchNotes();
    } catch (error) {
        showToast(error.message, "error");
    }
}

/* ==========================================
   RENDERING & REAL-TIME FILTERS
   ========================================== */

// Helper to format SQLite timestamp nicely
function formatDate(isoString) {
    if (!isoString) return "";
    try {
        const date = new Date(isoString);
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    } catch (e) {
        return isoString;
    }
}

// Render list of notes to DOM
function renderNotes(notesList) {
    notesContainer.innerHTML = "";

    if (notesList.length === 0) {
        notesContainer.innerHTML = `
            <div class="empty-state">
                <i data-lucide="folder-open" class="empty-icon"></i>
                <h3>No notes found</h3>
                <p>Try creating a new note or modifying your search query!</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    notesList.forEach(note => {
        // Map category color accent
        let catColor = "var(--color-personal)";
        if (note.category === "Work") catColor = "var(--color-work)";
        if (note.category === "Idea") catColor = "var(--color-idea)";
        if (note.category === "Important") catColor = "var(--color-important)";

        const card = document.createElement("div");
        card.className = "glass-card note-card";
        card.style.setProperty("--cat-color", catColor);
        
        // Escape content safely to prevent XSS
        const safeTitle = escapeHTML(note.title);
        const safeContent = escapeHTML(note.content);
        
        card.innerHTML = `
            <div>
                <div class="note-header">
                    <h3 class="note-title" title="${safeTitle}">${safeTitle}</h3>
                    <span class="tag-badge" style="--cat-color: ${catColor}">${note.category}</span>
                </div>
                <div class="note-content-wrap">
                    <p class="note-content">${safeContent}</p>
                </div>
            </div>
            <div class="note-footer">
                <span class="note-date">
                    <i data-lucide="calendar"></i>
                    ${formatDate(note.created_at)}
                </span>
                <div class="note-actions">
                    <button class="action-btn edit" onclick="openEditModal(${note.id}, \`${escapeQuotes(note.title)}\`, \`${escapeQuotes(note.content)}\`, '${note.category}')" title="Edit Note">
                        <i data-lucide="edit-3"></i>
                    </button>
                    <button class="action-btn delete" onclick="deleteNote(${note.id})" title="Delete Note">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </div>
        `;
        notesContainer.appendChild(card);
    });

    // Render Lucide SVGs in injected content
    lucide.createIcons();
}

// Client-side text query & category filtering combined
function filterNotes() {
    const query = searchInput.value.toLowerCase().trim();
    
    const filtered = allNotes.filter(note => {
        const matchesSearch = 
            note.title.toLowerCase().includes(query) || 
            note.content.toLowerCase().includes(query) ||
            note.category.toLowerCase().includes(query);
            
        const matchesCategory = 
            activeFilterCategory === "All" || 
            note.category === activeFilterCategory;
            
        return matchesSearch && matchesCategory;
    });

    renderNotes(filtered);
}

// Set active category filter pill
function setFilterCat(category) {
    activeFilterCategory = category;
    
    // Update active visual pill
    document.querySelectorAll(".filter-pill").forEach(pill => {
        if (pill.textContent.trim() === category) {
            pill.classList.add("active");
        } else {
            pill.classList.remove("active");
        }
    });

    filterNotes();
}

/* ==========================================
   GLASS TOAST SYSTEM
   ========================================== */

function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    const iconName = type === "success" ? "check-circle" : "alert-triangle";

    toast.innerHTML = `
        <i data-lucide="${iconName}" class="toast-icon"></i>
        <div class="toast-message">${escapeHTML(message)}</div>
        <div class="toast-progress"></div>
    `;

    container.appendChild(toast);
    lucide.createIcons();

    // Trigger sliding animation
    setTimeout(() => toast.classList.add("show"), 10);

    // Dynamic self dismissal with visual progress bar shrinking
    const duration = 3000;
    const progress = toast.querySelector(".toast-progress");
    let elapsed = 0;
    const intervalTime = 20;

    const barTimer = setInterval(() => {
        elapsed += intervalTime;
        const remainingPercentage = 100 - (elapsed / duration) * 100;
        if (progress) progress.style.width = `${remainingPercentage}%`;
        
        if (elapsed >= duration) {
            clearInterval(barTimer);
            toast.classList.remove("show");
            setTimeout(() => toast.remove(), 400); // Wait for transition
        }
    }, intervalTime);
}

/* ==========================================
   UTILITY HELPERS (XSS Prevention)
   ========================================== */

function escapeHTML(str) {
    if (!str) return "";
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function escapeQuotes(str) {
    if (!str) return "";
    return str
        .replace(/\\/g, "\\\\")
        .replace(/`/g, "\\`")
        .replace(/\$/g, "\\$")
        .replace(/"/g, '\\"')
        .replace(/'/g, "\\'");
}

// Initial Sync
fetchNotes();
