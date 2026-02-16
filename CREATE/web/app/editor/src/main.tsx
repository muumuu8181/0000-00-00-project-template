import React from "react";
import ReactDOM from "react-dom/client";
import Editor from "./Editor";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <div className="app-container">
      <header className="app-header">
        <h1>リアルタイムコラボレーションエディタ</h1>
        <p>複数ユーザーで同時編集が可能です</p>
      </header>
      <main>
        <Editor />
      </main>
      <footer>
        <a href="../../index.html">← メインアプリに戻る</a>
      </footer>
    </div>
  </React.StrictMode>,
);
