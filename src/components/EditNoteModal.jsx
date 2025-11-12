import React, { useState, useEffect } from "react";
import { Editor } from "react-simple-wysiwyg";

const NOTE_COLORS = [
  "#FFFFFF",
  "#FFF475",
  "#AECBFA",
  "#CBF0F8",
  "#D7AEFB",
  "#F28B82",
];
const DEFAULT_COLOR = NOTE_COLORS[0];

// --- 1. Pindahkan Fungsi Helper ke sini juga ---
const processTags = (tagString) => {
  if (tagString === "") return [];
  return tagString
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
};

// Fungsi kebalikan: ubah array jadi string untuk ditampilkan di input
const tagsArrayToString = (tagsArray) => {
  if (!tagsArray || tagsArray.length === 0) return "";
  return tagsArray.join(", "); // Gabungkan dengan koma dan spasi
};

function EditNoteModal({ note, onSave, onClose }) {
  // State LOKAL di dalam modal
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [tagsInput, setTagsInput] = useState(""); // <-- 2. State baru untuk input tag

  // useEffect ini sekarang juga akan mengatur tag
  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setColor(note.color || DEFAULT_COLOR);
      setTagsInput(tagsArrayToString(note.tags)); // <-- 3. Set input tag
    }
  }, [note]);

  // Handler untuk tombol Simpan
  const handleSave = (e) => {
    e.preventDefault();
    if (title === "" || content === "") {
      alert("Judul dan Isi tidak boleh kosong!");
      return;
    }

    const tagsArray = processTags(tagsInput); // Proses string tag

    // Kirim data yang sudah di-edit kembali ke HomePage
    onSave({
      id: note.id,
      title: title,
      content: content,
      color: color,
      tags: tagsArray, // <-- 4. Kirim array tag yang baru
    });
  };

  if (!note) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Edit Catatan</h2>
        <form onSubmit={handleSave} className="note-form">
          <div className="form-group">
            <label htmlFor="edit-title">Judul</label>
            <input /* ...props... */ />
          </div>
          <div className="form-group">
            <label htmlFor="edit-content">Isi Catatan</label>
            <Editor /* ...props... */ />
          </div>

          {/* --- 5. UI Input Tag BARU (di modal) --- */}
          <div className="form-group">
            <label htmlFor="edit-tags">Tags (pisahkan dengan koma)</label>
            <input
              type="text"
              id="edit-tags"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Contoh: kerja, penting, ide"
            />
          </div>

          <div className="form-group">
            <label>Warna Latar</label>
            <div className="color-picker">{/* ... color swatches ... */}</div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="submit-button">
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditNoteModal;
