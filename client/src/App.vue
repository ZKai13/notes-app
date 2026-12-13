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

onMounted(loadNotes);
</script>

<template>
  <h1>notes</h1>

  <input v-model="title" placeholder="title" />
  <input v-model="content" placeholder="content" />
  <button @click="addNote">Add</button>

  <p v-if="error" style="color: red">{{ error }}</p>

  <p v-if="notes.length === 0">No notes yet</p>

  <ul>
    <li v-for="n in notes" :key="n.id">
      <template v-if="editingId === n.id">
        <input v-model="editTitle" />
        <input v-model="editContent" />
        <button @click="saveEdit(n.id)">Save</button>
        <button @click="cancelEdit">Cancel</button>
      </template>
      <template v-else>
        {{ n.title }} - {{ n.content }}
        <button @click="startEdit(n)">Edit</button>
        <button @click="deleteNote(n.id)">Delete</button>
      </template>
    </li>
  </ul>
</template>