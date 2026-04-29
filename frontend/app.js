/* ====================================================
   Notes CRUD - Frontend Application
   Vanilla JS, fetch API, configurable backend URL
   ==================================================== */

// --- Configuration ---
const API_BASE = window.API_URL || 'http://localhost:4000/api';

// --- State ---
let notes = [];
let editingNoteId = null;

// --- DOM References ---
const notesListView = document.getElementById('notes-list-view');
const noteFormView = document.getElementById('note-form-view');
const notesListEl = document.getElementById('notes-list');
const emptyMessageEl = document.getElementById('empty-message');
const newNoteBtn = document.getElementById('new-note-btn');
const noteForm = document.getElementById('note-form');
const noteTitleInput = document.getElementById('note-title');
const noteContentInput = document.getElementById('note-content');
const cancelBtn = document.getElementById('cancel-btn');

// --- API Helpers ---
async function apiFetch(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

async function loadNotes() {
  notes = await apiFetch('/notes');
}

// --- Rendering ---
function renderNotesList() {
  notesListEl.innerHTML = '';

  if (notes.length === 0) {
    emptyMessageEl.classList.remove('hidden');
    return;
  }

  emptyMessageEl.classList.add('hidden');

  notes.forEach((note) => {
    const card = document.createElement('div');
    card.className = 'note-card';
    card.dataset.id = note.id;

    const preview = note.content ? note.content.substring(0, 120) : '';
    const date = new Date(note.updatedAt).toLocaleDateString();

    card.innerHTML = `
      <div class="note-card-header">
        <span class="note-card-title">${escapeHtml(note.title)}</span>
        <div class="note-card-actions">
          <button class="btn btn-primary btn-small edit-btn" data-id="${note.id}">Edit</button>
          <button class="btn btn-danger btn-small delete-btn" data-id="${note.id}">Delete</button>
        </div>
      </div>
      <div class="note-card-preview">${escapeHtml(preview)}</div>
      <div class="note-card-date">${date}</div>
    `;

    notesListEl.appendChild(card);
  });
}

function showListView() {
  notesListView.classList.remove('hidden');
  noteFormView.classList.add('hidden');
}

function showFormView() {
  notesListView.classList.add('hidden');
  noteFormView.classList.remove('hidden');
}

// --- Actions ---
function openCreateForm() {
  editingNoteId = null;
  noteTitleInput.value = '';
  noteContentInput.value = '';
  showFormView();
  noteTitleInput.focus();
}

function openEditForm(noteId) {
  const note = notes.find((n) => n.id === noteId);
  if (!note) return;

  editingNoteId = noteId;
  noteTitleInput.value = note.title;
  noteContentInput.value = note.content;
  showFormView();
  noteTitleInput.focus();
}

function cancelForm() {
  showListView();
  editingNoteId = null;
}

async function saveNote() {
  const title = noteTitleInput.value.trim();
  const content = noteContentInput.value;

  if (!title) {
    noteTitleInput.focus();
    return;
  }

  try {
    if (editingNoteId) {
      await apiFetch(`/notes/${editingNoteId}`, {
        method: 'PUT',
        body: JSON.stringify({ title, content }),
      });
    } else {
      await apiFetch('/notes', {
        method: 'POST',
        body: JSON.stringify({ title, content }),
      });
    }

    await loadNotes();
    renderNotesList();
    showListView();
  } catch (err) {
    alert('Failed to save note: ' + err.message);
  }
}

async function deleteNote(noteId) {
  if (!confirm('Delete this note?')) return;

  try {
    await apiFetch(`/notes/${noteId}`, { method: 'DELETE' });
    await loadNotes();
    renderNotesList();
  } catch (err) {
    alert('Failed to delete note: ' + err.message);
  }
}

// --- Utility ---
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// --- Event Listeners ---
newNoteBtn.addEventListener('click', openCreateForm);
cancelBtn.addEventListener('click', cancelForm);

noteForm.addEventListener('submit', (e) => {
  e.preventDefault();
  saveNote();
});

notesListEl.addEventListener('click', (e) => {
  const editBtn = e.target.closest('.edit-btn');
  const deleteBtn = e.target.closest('.delete-btn');

  if (editBtn) {
    e.stopPropagation();
    openEditForm(editBtn.dataset.id);
  } else if (deleteBtn) {
    e.stopPropagation();
    deleteNote(deleteBtn.dataset.id);
  }
});

// --- Initialization ---
async function init() {
  try {
    await loadNotes();
    renderNotesList();
  } catch (err) {
    console.error('Failed to load notes:', err);
    emptyMessageEl.textContent = 'Could not connect to the server.';
    emptyMessageEl.classList.remove('hidden');
  }
}

init();
