import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Eta } from 'eta'; 

// --- STYLES: Custom Scrollbars ---
const scrollbarStyles = `
  .custom-scrollbar::-webkit-scrollbar { width: 10px; height: 10px; }
  .custom-scrollbar::-webkit-scrollbar-track { background: #111827; }
  .custom-scrollbar::-webkit-scrollbar-thumb { background: #374151; border-radius: 5px; border: 2px solid #111827; }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #4b5563; }
`;

// --- ICONS ---
const Icons = {
  Play: () => <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>,
  Check: () => <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>,
  Copy: () => <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>,
  Spinner: () => <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>,
  Github: () => <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405 1.02 0 2.04.135 3 .405 2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.285 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
};

// --- TOAST NOTIFICATION ---
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;
  const bgClass = type === 'error' ? 'bg-red-600 border-red-500' : 'bg-green-600 border-green-500';

  return (
    <div className={`fixed bottom-12 right-6 ${bgClass} border text-white px-4 py-3 rounded-lg shadow-2xl flex items-center space-x-3 z-50 animate-bounce-in max-w-sm`}>
      {type === 'error' ? (
        <svg className="h-6 w-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
      ) : (
        <svg className="h-6 w-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
      )}
      <span className="text-sm font-medium break-words">{message}</span>
      <button onClick={onClose} className="opacity-70 hover:opacity-100 ml-auto">✕</button>
    </div>
  );
};

// --- CODE EDITOR ---
const CodeEditor = ({ label, color, value, onChange, placeholder, readOnly = false }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative w-full h-full bg-gray-900 group border-l border-gray-800">
      <div className={`absolute top-0 left-0 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white ${color} rounded-br-lg shadow-sm z-10 select-none pointer-events-none`}>
        {label}
      </div>
      <button 
        onClick={handleCopy}
        className="absolute top-2 right-2 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white p-1.5 rounded-md transition-all z-20 border border-gray-700 shadow-sm opacity-0 group-hover:opacity-100 focus:opacity-100"
        title="Copy"
      >
        {copied ? <span className="text-green-400 text-xs font-bold px-1">Copied!</span> : <Icons.Copy />}
      </button>
      <textarea
        value={value}
        onChange={(e) => !readOnly && onChange(e.target.value)}
        readOnly={readOnly}
        className={`custom-scrollbar w-full h-full bg-gray-900 text-gray-300 font-mono text-sm p-4 pt-10 resize-none focus:outline-none focus:ring-0 border-none leading-relaxed ${readOnly ? 'cursor-default text-gray-400 bg-black' : ''}`}
        spellCheck="false"
        placeholder={placeholder}
      />
    </div>
  );
};

// --- MAIN COMPONENT ---
const EtaPlayground = () => {
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = scrollbarStyles;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // --- STATE ---
  const [leftWidth, setLeftWidth] = useState(40);
  const [topHeight, setTopHeight] = useState(50);
  const [method, setMethod] = useState('render'); 
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState({ message: '', type: '' });

  // --- DEFAULTS ---
  const defaultPayload = JSON.stringify({
    title: "Eta Playground",
    user: { name: "Developer", role: "Admin" },
    items: ["React", "Eta", "TailwindCSS"]
  }, null, 2);

  const defaultTemplate = `<div class="card">
  <h1>Welcome, <%= it.user.name %>!</h1>
  <p class="role">Role: <%= it.user.role %></p>

  <% if (it.items.length > 0) { %>
    <ul>
      <% it.items.forEach(function(item) { %>
        <li><%= item %></li>
      <% }) %>
    </ul>
  <% } else { %>
    <p>No items found.</p>
  <% } %>
</div>`;

  const [payloadCode, setPayloadCode] = useState(defaultPayload);
  const [templateCode, setTemplateCode] = useState(defaultTemplate);
  const [outputCode, setOutputCode] = useState('');

  // --- PRODUCTION RUN LOGIC ---
  const handleRun = async () => {
    setToast({ message: '', type: '' });
    setIsLoading(true);
    setOutputCode('');

    // Slight timeout to ensure UI updates (spinner) before heavy sync work
    setTimeout(async () => {
        try {
            // 1. Validate JSON
            let data = {};
            try {
                if (payloadCode.trim()) {
                    data = JSON.parse(payloadCode);
                }
            } catch (e) {
                throw new Error("Invalid JSON in Payload: " + e.message);
            }

            // 2. Initialize Eta
            const eta = new Eta(); 

            let result = '';

            // 3. Process based on selected method
            if (method === 'render') {
                result = eta.renderString(templateCode, data);

            } else if (method === 'renderAsync') {
                result = await eta.renderStringAsync(templateCode, data);

            } else if (method === 'compile') {
                const compiledFn = eta.compile(templateCode);
                result = compiledFn.toString(); 
            }

            setOutputCode(result);
            setToast({ message: 'Compiled Successfully', type: 'success' });

        } catch (err) {
            console.error(err);
            setOutputCode(`Error:\n${err.message}`);
            setToast({ message: err.message, type: 'error' });
        } finally {
            setIsLoading(false);
        }
    }, 300);
  };

  // --- DRAG HANDLERS ---
  const isResizingWidth = useRef(false);
  const isResizingHeight = useRef(false);

  const handleMouseMove = useCallback((e) => {
    if (isResizingWidth.current) {
        const newWidth = (e.clientX / window.innerWidth) * 100;
        if (newWidth > 15 && newWidth < 85) setLeftWidth(newWidth);
    }
    if (isResizingHeight.current) {
        const headerHeight = 64; 
        const footerHeight = 32;
        const availableHeight = window.innerHeight - headerHeight - footerHeight;
        const newHeight = ((e.clientY - headerHeight) / availableHeight) * 100;
        if (newHeight > 10 && newHeight < 90) setTopHeight(newHeight);
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    isResizingWidth.current = false;
    isResizingHeight.current = false;
    document.body.style.cursor = 'default';
    document.body.style.userSelect = 'auto';
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div className="flex flex-col h-screen w-full bg-gray-900 text-gray-300 font-sans overflow-hidden">
      
      {/* Notifications */}
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: '' })} />

      {/* HEADER */}
      <header className="h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-6 shrink-0 z-30 shadow-md">
        <div className="flex items-center">
            <div className="flex items-center space-x-2 mr-6">
                <span className="text-2xl font-bold text-white tracking-tight">Eta</span>
                <span className="bg-blue-600 text-[10px] font-bold text-white px-1.5 py-0.5 rounded tracking-wide">PLAY</span>
            </div>
            
            <div className="h-6 w-px bg-gray-600 mx-4 hidden md:block"></div>

            <div className="flex items-center space-x-3">
                <span className="text-xs font-semibold text-gray-500 uppercase">Method:</span>
                <select 
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className="bg-gray-900 border border-gray-600 text-white text-xs rounded-md px-2 py-1.5 focus:border-blue-500 outline-none transition-colors cursor-pointer"
                >
                    <option value="render">Eta.renderString()</option>
                    <option value="renderAsync">Eta.renderStringAsync()</option>
                    {/* <option value="compile">Eta.compile()</option> */}
                </select>
            </div>
        </div>

        <button 
            disabled={isLoading}
            className={`flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-md text-sm font-bold shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed`}
            onClick={handleRun}
        >
            {isLoading ? <Icons.Spinner /> : <Icons.Play />}
            <span>{isLoading ? 'Processing...' : 'Run Preview'}</span>
        </button>
      </header>

      {/* WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* LEFT PANEL */}
        <div className="flex flex-col h-full" style={{ width: `${leftWidth}%` }}>
            <div className="relative w-full overflow-hidden" style={{ height: `${topHeight}%` }}>
                <CodeEditor 
                    label="Payload (JSON)" color="bg-purple-600" 
                    value={payloadCode} onChange={setPayloadCode} placeholder="{ ... }"
                />
            </div>
            {/* Horizontal Resizer */}
            <div 
                className="h-2 w-full bg-gray-800 hover:bg-blue-600 cursor-row-resize flex items-center justify-center border-t border-b border-gray-700 z-20 transition-colors"
                onMouseDown={() => { isResizingHeight.current = true; document.body.style.cursor = 'row-resize'; }}
            >
               <div className="w-6 h-1 bg-gray-600 rounded-full opacity-50"></div>
            </div>
            <div className="relative flex-1 w-full overflow-hidden">
                <CodeEditor 
                    label="Template (Eta)" color="bg-orange-500" 
                    value={templateCode} onChange={setTemplateCode} placeholder="Hello <%= it.name %>"
                />
            </div>
        </div>

        {/* Vertical Resizer */}
        <div 
            className="w-2 h-full bg-gray-800 hover:bg-blue-600 cursor-col-resize flex items-center justify-center border-l border-r border-gray-700 z-30 transition-colors"
            onMouseDown={() => { isResizingWidth.current = true; document.body.style.cursor = 'col-resize'; document.body.style.userSelect = 'none'; }}
        >
            <div className="h-6 w-1 bg-gray-600 rounded-full opacity-50"></div>
        </div>

        {/* RIGHT PANEL */}
        <div className="relative flex-1 h-full bg-black overflow-hidden">
            <CodeEditor 
                label={method === 'compile' ? "Output (JS Function)" : "Output (HTML)"} 
                color="bg-green-600" 
                value={outputCode} onChange={setOutputCode} readOnly={true} placeholder="Waiting for output..."
            />
        </div>
      </div>

      {/* FOOTER */}
      <footer className="h-8 bg-gray-900 border-t border-gray-800 flex items-center justify-between px-4 text-[11px] text-gray-500 shrink-0 z-40 select-none">
        <div className="flex items-center space-x-1">
            <span>Built by</span>
            <a href="https://github.com/AvdheshPal" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white font-medium transition-colors flex items-center space-x-1">
                <span>Avdhesh Pal</span>
                <Icons.Github />
            </a>
        </div>
        
        <div className="flex items-center space-x-4">
             <a href="mailto:avdheshpal2201@gmail.com" className="hover:text-blue-400 transition-colors">
                Feedback / Report Issue
             </a>
        </div>
      </footer>
    </div>
  );
};

export default EtaPlayground;