import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebaseConfig";
import {
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  doc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { Editor } from "react-simple-wysiwyg";

import NoteCard from "../components/NoteCard";
import EditNoteModal from "../components/EditNoteModal";

// --- Variabel Global & Fungsi Helper ---
const NOTE_COLORS = [
  "#FFFFFF",
  "#FFF475",
  "#AECBFA",
  "#CBF0F8",
  "#D7AEFB",
  "#F28B82",
];
const DEFAULT_COLOR = NOTE_COLORS[0]; // Putih

const processTags = (tagString) => {
  if (tagString === "") return []; // Jika kosong, kembalikan array kosong
  return tagString
    .split(",") // 1. Pisahkan dengan koma
    .map((tag) => tag.trim()) // 2. Hapus spasi di awal/akhir
    .filter((tag) => tag.length > 0); // 3. Hapus tag yang kosong
};
// -------------------------------------

function HomePage() {
  const { currentUser } = useAuth();

  // State untuk form "Create"
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [tagsInput, setTagsInput] = useState("");
  const [loading, setLoading] = useState(false); // Loading untuk form submit

  // State untuk Data
  const [notes, setNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(true);

  // State untuk Modal Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentNote, setCurrentNote] = useState(null);

  // State untuk Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState(null);

  // --- 1. READ (Baca Catatan) ---
  useEffect(() => {
    if (!currentUser) {
      setNotesLoading(false);
      return;
    }
    const notesCollection = collection(db, "users", currentUser.uid, "notes");
    const q = query(notesCollection, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const notesData = [];
        snapshot.forEach((doc) => {
          notesData.push({ id: doc.id, ...doc.data() });
        });
        setNotes(notesData);
        setNotesLoading(false);
      },
      (error) => {
        console.error("Error mengambil catatan:", error);
        setNotesLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  // --- 2. CREATE (Buat Catatan) ---
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (title === "" || content === "") {
      alert("Judul dan Isi tidak boleh kosong!");
      return;
    }
    setLoading(true);

    const tagsArray = processTags(tagsInput); // Proses string tag menjadi array

    try {
      const notesCollection = collection(db, "users", currentUser.uid, "notes");
      await addDoc(notesCollection, {
        title: title,
        content: content,
        color: color,
        tags: tagsArray,
        createdAt: serverTimestamp(),
        userId: currentUser.uid,
      });
      // Reset form
      setTitle("");
      setContent("");
      setColor(DEFAULT_COLOR);
      setTagsInput("");
    } catch (error) {
      console.error("Error menambah catatan: ", error);
    }
    setLoading(false);
  };

  // --- 3. DELETE (Hapus Catatan) ---
  const handleDeleteNote = async (noteId) => {
    if (!window.confirm("Apakah kamu yakin ingin menghapus catatan ini?")) {
      return;
    }
    try {
      const noteRef = doc(db, "users", currentUser.uid, "notes", noteId);
      await deleteDoc(noteRef);
    } catch (error) {
      console.error("Error menghapus catatan: ", error);
    }
  };

  // --- 4. UPDATE (Edit Catatan) ---
  const openEditModal = (note) => {
    setCurrentNote(note);
    setIsModalOpen(true);
  };

  const closeEditModal = () => {
    setCurrentNote(null);
    setIsModalOpen(false);
  };

  const handleUpdateNote = async (updatedNote) => {
    try {
      const noteRef = doc(
        db,
        "users",
        currentUser.uid,
        "notes",
        updatedNote.id
      );
      await updateDoc(noteRef, {
        title: updatedNote.title,
        content: updatedNote.content,
        color: updatedNote.color,
        tags: updatedNote.tags,
      });
      closeEditModal();
    } catch (error) {
      console.error("Error mengupdate catatan: ", error);
      alert("Gagal mengupdate catatan.");
    }
  };

  // --- 5. Logika Filter (Tag & Search) ---
  const handleTagClick = (tag) => {
    setSelectedTag(tag);
    setSearchQuery(""); // Kosongkan pencarian saat filter tag
  };

  const clearTagFilter = () => {
    setSelectedTag(null);
  };

  const filteredNotes = notes.filter((note) => {
    const plainContent = note.content.replace(/<[^>]+>/g, "");
    const searchMatch =
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plainContent.toLowerCase().includes(searchQuery.toLowerCase());
    const tagMatch =
      !selectedTag || (note.tags && note.tags.includes(selectedTag));
    return searchMatch && tagMatch;
  });

  // --- 6. RENDER KOMPONEN (JSX) ---
  return (
    <div className="homepage-container">
      {/* --- FORM CREATE --- */}
      <div className="note-form-container">
        <h2>Buat Catatan Baru</h2>
        <form onSubmit={handleAddNote} className="note-form">
          <div className="form-group">
            <label htmlFor="title">Judul</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul catatanmu"
            />
          </div>
          <div className="form-group">
            <label>Isi Catatan</label>
            <Editor
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="simple-editor"
            />
          </div>
          <div className="form-group">
            <label htmlFor="tags">Tags (pisahkan dengan koma)</label>
            <input
              type="text"
              id="tags"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Contoh: kerja, penting, ide"
            />
          </div>
          <div className="form-group">
            <label>Warna Latar</label>
            <div className="color-picker">
              {NOTE_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={`color-swatch ${color === c ? "active" : ""}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>
          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? "Menyimpan..." : "Simpan Catatan"}
          </button>
        </form>
      </div>

      {/* --- DAFTAR CATATAN (READ) --- */}
      <div className="notes-list-container">
        <h2>Catatan Saya</h2>

        <div className="search-bar-container">
          <input
            type="text"
            placeholder="Cari catatan berdasarkan judul atau isi..."
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {selectedTag && (
          <div className="active-tag-filter">
            Menampilkan catatan dengan tag:
            <span className="tag-pill active">
              #{selectedTag}
              <button onClick={clearTagFilter}>&times;</button>
            </span>
          </div>
        )}

        {notesLoading && <p>Memuat catatan...</p>}

        {!notesLoading && notes.length === 0 && (
          <p>Kamu belum punya catatan. Ayo buat satu!</p>
        )}

        {!notesLoading && notes.length > 0 && filteredNotes.length === 0 && (
          <p>Tidak ada catatan yang cocok dengan pencarianmu.</p>
        )}

        <div className="notes-grid">
          {filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onEdit={openEditModal}
              onDelete={handleDeleteNote}
              onTagClick={handleTagClick}
            />
          ))}
        </div>
      </div>

      {/* --- MODAL EDIT (RENDER KONDISIONAL) --- */}
      {isModalOpen && (
        <EditNoteModal
          note={currentNote}
          onSave={handleUpdateNote}
          onClose={closeEditModal}
        />
      )}
    </div>
  );
}

export default HomePage;
