import { useState, useEffect } from 'react';
import Sidebar      from './components/Sidebar';
import Toast        from './components/Toast';
import Dashboard    from './pages/Dashboard';
import Upload       from './pages/Upload';
import Manage       from './pages/Manage';
import Chat         from './pages/Chat';
import { useDocuments }    from './hooks/useDocuments';
import { useChat }         from './hooks/useChat';
import { useNotification } from './hooks/useNotification';

// Inject shared CSS that every component relies on
const SHARED_CSS = `
  .nav-item {
    display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;
    cursor:pointer;transition:all .2s;color:#8B949E;font-size:13px;font-weight:500;
    border:1px solid transparent;
  }
  .nav-item:hover { background:#161B22; color:#E6EDF3; }
  .nav-item.active { background:rgba(0,212,255,.1); color:#00D4FF; border-color:rgba(0,212,255,.2); }
  .card { background:#161B22; border:1px solid #21262D; border-radius:12px; transition:border-color .2s; }
  .card:hover { border-color:#484F58; }
  .input {
    background:#111318; border:1px solid #21262D; color:#E6EDF3;
    border-radius:8px; padding:8px 12px; font-size:13px;
    font-family:'DM Sans',sans-serif; outline:none; width:100%;
    transition:border-color .2s;
  }
  .input:focus { border-color:#00D4FF; }
  .input::placeholder { color:#484F58; }
  .btn {
    display:inline-flex;align-items:center;gap:6px;padding:8px 16px;
    border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;border:none;
    transition:all .2s;font-family:'DM Sans',sans-serif;white-space:nowrap;
  }
  .btn-primary { background:linear-gradient(135deg,#00D4FF,#00FF94); color:#000; }
  .btn-primary:hover { opacity:.85; transform:translateY(-1px); }
  .btn-secondary { background:#161B22; color:#8B949E; border:1px solid #21262D; }
  .btn-secondary:hover { border-color:#00D4FF; color:#E6EDF3; }
  .btn:disabled { opacity:.4; cursor:not-allowed; pointer-events:none; }
  @keyframes pulse   { 0%,100%{opacity:1}50%{opacity:.4} }
  @keyframes spin    { to{transform:rotate(360deg)} }
  @keyframes shimmer { from{background-position:-200% 0}to{background-position:200% 0} }
`;

export default function App() {
  const [page, setPage] = useState('dashboard');
  const { notification, notify } = useNotification();

  const {
    documents, vectorStore, uploadProgress, uploadFiles,
    deleteDocument, initDemos, totalChunks,
  } = useDocuments();

  const { messages, isLoading, sendMessage, clearChat } = useChat(vectorStore);

  // Load demo SOPs on mount
  useEffect(() => { initDemos(); }, [initDemos]);

  // Wrapper so Dashboard can trigger a chat message and navigate
  const dashboardSend = (q) => {
    setPage('chat');
    setTimeout(() => sendMessage(q, { filterDoc: 'all', explainMode: 'technical' }), 120);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#0A0C10' }}>
      <style>{SHARED_CSS}</style>

      <Sidebar
        page={page}
        setPage={setPage}
        documents={documents}
        totalChunks={totalChunks}
      />

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {page === 'dashboard' && (
          <Dashboard
            documents={documents}
            totalChunks={totalChunks}
            messages={messages}
            setPage={setPage}
            sendMessage={dashboardSend}
          />
        )}
        {page === 'upload' && (
          <Upload
            uploadFiles={uploadFiles}
            uploadProgress={uploadProgress}
            notify={notify}
          />
        )}
        {page === 'manage' && (
          <Manage
            documents={documents}
            deleteDocument={deleteDocument}
            setPage={setPage}
            notify={notify}
          />
        )}
        {page === 'chat' && (
          <Chat
            messages={messages}
            isLoading={isLoading}
            sendMessage={sendMessage}
            clearChat={clearChat}
            documents={documents}
          />
        )}
      </main>

      <Toast notification={notification} />
    </div>
  );
}
