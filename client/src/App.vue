<script setup>
import { ref, onMounted } from 'vue';

const notes = ref([]);
const title = ref('');
const content = ref('');
const error = ref('');

async function loadNotes() {
  const res = await fetch('/api/notes');
  notes.value = await res.json();
}

async function addNote() {
  const res = await fetch('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: title.value, content: content.value })
  });

  if (!res.ok) {
    const data = await res.json();
    error.value = data.error;
    return;
  }

  error.value = '';
  title.value = '';
  content.value = '';
  await loadNotes();
}

async function deleteNote(id) {
  if (!confirm('Delete this note?')) return;

  await fetch(`/api/notes/${id}`, { method: 'DELETE' });
  await loadNotes();
}

const editingId = ref(null);
const editTitle = ref('');
const editContent = ref('');

function startEdit(n) {
  editingId.value = n.id;
  editTitle.value = n.title;
  editContent.value = n.content;
}

function cancelEdit() {
  error.value = '';
  editingId.value = null;
}

async function saveEdit(id) {
  const res = await fetch(`/api/notes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: editTitle.value, content: editContent.value })
  });

  if (!res.ok) {
    const data = await res.json();
    error.value = data.error;
    return;
  }

  error.value = '';
  editingId.value = null;
  await loadNotes();
}

// created_at is stored in UTC, e.g. "2026-12-13 14:05:00".
// Adding "T" and "Z" marks it as UTC so the browser shows the user's local date.
function formatDate(s) {
  if (!s) return '';
  return new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

onMounted(loadNotes);
</script>

<template>
  <div class="container">
    <header class="top">
      <span class="logo"></span>
      <span class="brand">Notes</span>
    </header>

    <section class="hero">
      <h1>Your notes, <span class="accent">in one place.</span></h1>
      <p class="sub">Write it down once. Edit or delete it any time.</p>

      <div class="add-form">
        <input v-model="title" placeholder="Title" aria-label="Title" />
        <input v-model="content" placeholder="Content" aria-label="Content" />
        <button class="btn primary" @click="addNote">Add</button>
      </div>
    </section>

    <p v-if="error" class="error">{{ error }}</p>

    <p v-if="notes.length === 0" class="empty">No notes yet</p>

    <ul class="notes">
      <li v-for="n in notes" :key="n.id" class="note">
        <template v-if="editingId === n.id">
          <div class="edit-form">
            <input v-model="editTitle" aria-label="Title" />
            <input v-model="editContent" aria-label="Content" />
          </div>
          <div class="note-footer">
            <span class="chip">{{ formatDate(n.created_at) }}</span>
            <div class="actions">
              <button class="btn primary small" @click="saveEdit(n.id)">Save</button>
              <button class="btn outline small" @click="cancelEdit">Cancel</button>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="note-text">
            <h3>{{ n.title }}</h3>
            <p>{{ n.content }}</p>
          </div>
          <div class="note-footer">
            <span class="chip">{{ formatDate(n.created_at) }}</span>
            <div class="actions">
              <button class="btn outline small" @click="startEdit(n)">Edit</button>
              <button class="btn danger small" @click="deleteNote(n.id)">Delete</button>
            </div>
          </div>
        </template>
      </li>
    </ul>
  </div>
</template>

<style>
:root {
  --forest: #06390c;
  --dark: #041e1a;
  --mint: #00ff88;
  --chip: #d9f7e8;
  --danger: #c2362b;
}

.container {
  max-width: 960px;
  margin: 0 auto;
  padding: 1.5rem 1rem 3rem;
}

.top {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 1.5rem;
}

.logo {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: var(--forest);
}

.brand {
  font-size: 1.4rem;
  font-weight: 700;
  letter-spacing: -0.3px;
}

.hero {
  padding: 2rem;
  border-radius: 32px;
  color: white;
  background:
    radial-gradient(ellipse 50% 90% at 100% 0%, rgba(0, 255, 136, 0.32), rgba(0, 255, 136, 0) 70%),
    var(--dark);
}

.hero h1 {
  margin: 0;
  font-size: 2.5rem;
  line-height: 1.15;
  font-weight: 600;
  letter-spacing: -1px;
}

.accent {
  color: var(--mint);
}

.sub {
  margin: 0.4rem 0 1.25rem;
  color: rgba(255, 255, 255, 0.75);
}

input {
  width: 100%;
  min-width: 0;
  padding: 0.85rem 1.2rem;
  border: 1px solid #d9d2c5;
  border-radius: 9999px;
  background: white;
  color: var(--forest);
  font-family: inherit;
  font-size: 1rem;
}

.add-form,
.edit-form {
  display: flex;
  gap: 0.6rem;
}

.add-form input {
  flex: 1;
}

.add-form input:nth-child(2) {
  flex: 2;
}

.btn {
  padding: 0.85rem 1.6rem;
  border: 1px solid transparent;
  border-radius: 9999px;
  background: transparent;
  font-family: inherit;
  font-size: 1rem;
  cursor: pointer;
}

.btn.primary {
  background: var(--mint);
  color: var(--forest);
  font-weight: 600;
}

.btn.outline {
  border-color: var(--forest);
  color: var(--forest);
}

.btn.danger {
  border-color: var(--danger);
  color: var(--danger);
}

.btn.small {
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
}

.error {
  color: var(--danger);
  font-weight: 500;
}

.empty {
  text-align: center;
  color: #5d7a60;
  margin-top: 2rem;
}

.notes {
  list-style: none;
  padding: 0;
  margin: 1.5rem 0 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.note {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.9rem;
  padding: 1.25rem;
  border-radius: 24px;
  background: white;
  border: 1px solid #efe8dc;
  box-shadow: 0 1px 3px rgba(6, 57, 12, 0.08);
}

.note-text h3 {
  margin: 0 0 0.35rem;
  font-size: 1.25rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.note-text p {
  margin: 0;
  color: #3d5a40;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.edit-form {
  flex-direction: column;
}

.note-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.chip {
  padding: 0.35rem 0.75rem;
  border-radius: 9999px;
  background: var(--chip);
  font-size: 0.8rem;
  font-weight: 500;
  white-space: nowrap;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

/* Phones: one column, form fields stacked */
@media (max-width: 640px) {
  .hero {
    padding: 1.5rem 1.25rem;
    border-radius: 24px;
  }

  .hero h1 {
    font-size: 1.9rem;
  }

  .add-form {
    flex-direction: column;
  }

  .notes {
    grid-template-columns: 1fr;
  }
}
</style>
