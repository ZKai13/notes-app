const express = require('express');
const path = require('path');
const app = express();
const db = require('./db');

app.use(express.json()); // parse JSON request bodies

app.get('/api/hello', (req, res) => {
  res.json({ message: 'it works' });
});

app.get('/api/notes', (req, res) => {
  const notes = db.prepare('SELECT * FROM notes').all();
  res.json(notes);
});

app.post('/api/notes', (req, res) => {
  const { title, content } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }

  const result = db
    .prepare('INSERT INTO notes (title, content) VALUES (?, ?)')
    .run(title, content);

  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(note);
});

app.delete('/api/notes/:id', (req, res) => {
  const result = db
    .prepare('DELETE FROM notes WHERE id = ?')
    .run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'note not found' });
  }

  res.json({ success: true });
});

app.put('/api/notes/:id', (req, res) => {
  const { title, content } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }

  const result = db
    .prepare('UPDATE notes SET title = ?, content = ? WHERE id = ?')
    .run(title, content, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'note not found' });
  }

  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  res.json(note);
});

// Production: serve the built frontend, so one service runs the whole app
const distPath = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(distPath));
app.use((req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`running on ${PORT}`));