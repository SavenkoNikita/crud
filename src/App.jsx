import { Component } from 'react';
import './App.css';

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      notes: [],
      loading: false,
      error: null,
      newNoteContent: ''
    };
    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleAddNote = this.handleAddNote.bind(this);
    this.handleDeleteNote = this.handleDeleteNote.bind(this);
    this.loadNotes = this.loadNotes.bind(this);
  }

  async loadNotes() {
    this.setState({ loading: true, error: null });
    try {
      const response = await fetch('http://localhost:7070/notes');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      this.setState({ notes: data, loading: false });
    } catch (error) {
      this.setState({ error: error.message, loading: false });
    }
  }

  async handleAddNote(event) {
    event.preventDefault();
    if (!this.state.newNoteContent.trim()) return;

    this.setState({ loading: true, error: null });

    try {
      const response = await fetch('http://localhost:7070/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: 0,
          content: this.state.newNoteContent.trim()
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      this.setState({ newNoteContent: '' });
      await this.loadNotes();

    } catch (error) {
      this.setState({ error: error.message, loading: false });
    }
  }

  async handleDeleteNote(id) {
    this.setState({ loading: true, error: null });

    try {
      const response = await fetch(`http://localhost:7070/notes/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      await this.loadNotes();

    } catch (error) {
      this.setState({ error: error.message, loading: false });
    }
  }

  handleInputChange(event) {
    this.setState({ newNoteContent: event.target.value });
  }

  componentDidMount() {
    this.loadNotes();
  }

  render() {
    const { notes, loading, error, newNoteContent } = this.state;

    return (
      <div className="App">
        <h1>CRUD — Заметки</h1>
        <div className="controls">
          <form onSubmit={this.handleAddNote} className="note-form">
            <input
              type="text"
              value={newNoteContent}
              onChange={this.handleInputChange}
              placeholder="Введите новую заметку..."
              disabled={loading}
            />
            <button type="submit" disabled={loading}>Добавить</button>
          </form>
          <button onClick={this.loadNotes} disabled={loading}>Обновить</button>
        </div>
        {loading && <div className="loading">Загрузка...</div>}
        {error && <div className="error">Ошибка: {error}</div>}
        <div className="notes-container">
          {notes.map(note => (
            <div key={note.id} className="note-item">
              <div className="note-content">{note.content}</div>
              <button
                className="note-delete"
                onClick={() => this.handleDeleteNote(note.id)}
                disabled={loading}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }
}

export default App;