import React from "react";

// 1. Tambahkan prop baru: 'onTagClick'
function NoteCard({ note, onEdit, onDelete, onTagClick }) {
  const formatDate = (timestamp) => {
    if (!timestamp) return "...";
    return timestamp.toDate().toLocaleDateString("id-ID");
  };

  const cardColor = note.color || "#FFFFFF";

  return (
    <div className="note-card" style={{ backgroundColor: cardColor }}>
      <div className="note-card-content">
        <h3>{note.title}</h3>
        <p className="note-date">Dibuat: {formatDate(note.createdAt)}</p>

        <div
          className="note-text"
          dangerouslySetInnerHTML={{ __html: note.content }}
        />

        {note.tags && note.tags.length > 0 && (
          <div className="tag-list">
            {note.tags.map((tag, index) => (
              // 2. Ganti 'span' menjadi 'button'
              <button
                key={index}
                className="tag-pill"
                // 3. Panggil 'onTagClick' saat diklik
                onClick={() => onTagClick(tag)}
              >
                #{tag} {/* Tambahkan '#' agar terlihat seperti tag */}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="note-card-actions">
        <button className="btn-edit" onClick={() => onEdit(note)}>
          Edit
        </button>
        <button className="btn-delete" onClick={() => onDelete(note.id)}>
          Hapus
        </button>
      </div>
    </div>
  );
}

export default NoteCard;
