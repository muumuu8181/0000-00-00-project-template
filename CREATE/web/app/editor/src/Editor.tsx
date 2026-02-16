import React, { useEffect, useRef, useState } from "react";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import Quill from "quill";
import QuillCursors from "quill-cursors";
import { QuillBinding } from "y-quill";
import randomColor from "randomcolor";

// Import styles
import "quill/dist/quill.snow.css";

// Register QuillCursors
Quill.register("modules/cursors", QuillCursors);

const Editor: React.FC = () => {
  const ydoc = useRef<Y.Doc>(new Y.Doc());
  const provider = useRef<WebsocketProvider | null>(null);
  const binding = useRef<QuillBinding | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<string>("disconnected");
  const [username, setUsername] = useState<string>(
    `User-${Math.floor(Math.random() * 1000)}`,
  );
  const [color] = useState<string>(randomColor());
  const [undoManager, setUndoManager] = useState<Y.UndoManager | null>(null);

  useEffect(() => {
    if (!editorRef.current) return;

    // Connect to the WebSocket server
    // Using default y-websocket port 1234
    // Room name: 'quill-demo-room'
    // Fallback to a public demo server if localhost fails? No, stick to localhost for now as per plan.
    provider.current = new WebsocketProvider(
      "ws://localhost:1234",
      "quill-demo-room",
      ydoc.current,
    );

    // Update status based on connection
    provider.current.on("status", (event: { status: string }) => {
      setStatus(event.status);
    });

    // Initialize Quill
    const quill = new Quill(editorRef.current, {
      modules: {
        cursors: true,
        toolbar: [
          [{ header: [1, 2, false] }],
          ["bold", "italic", "underline"],
          ["image", "code-block"],
        ],
        history: {
          userOnly: true, // Only handle local changes for history
        },
      },
      placeholder: "Start typing here...",
      theme: "snow",
    });

    // Initialize Binding
    const type = ydoc.current.getText("quill");
    binding.current = new QuillBinding(type, quill, provider.current.awareness);

    // Initialize UndoManager
    const um = new Y.UndoManager(type);
    setUndoManager(um);

    // Set user awareness info (cursor color and name)
    const awareness = provider.current.awareness;
    awareness.setLocalStateField("user", {
      name: username,
      color: color,
    });

    return () => {
      provider.current?.destroy();
      ydoc.current.destroy();
      binding.current?.destroy();
    };
  }, []); // Run once on mount

  // Update username in awareness when changed
  useEffect(() => {
    if (provider.current) {
      const awareness = provider.current.awareness;
      awareness.setLocalStateField("user", {
        name: username,
        color: color,
      });
    }
  }, [username, color]);

  return (
    <div className="editor-container">
      <div className="status-bar">
        Status: <span className={`status-${status}`}>{status}</span>
        <div className="user-input">
          <label>Name: </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="actions">
          <button onClick={() => undoManager?.undo()}>Undo</button>
          <button onClick={() => undoManager?.redo()}>Redo</button>
        </div>
      </div>
      <div
        ref={editorRef}
        style={{ height: "400px", backgroundColor: "white" }}
      />
    </div>
  );
};

export default Editor;
