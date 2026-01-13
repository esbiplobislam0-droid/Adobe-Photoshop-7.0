
import React, { useState, useEffect, useRef } from 'react';
import { parseManifestXML, formatBytes } from './utils/xmlParser';
import { ManifestData, ArchiveFile, ChatMessage } from './types';
import { analyzeManifestWithAI } from './services/geminiService';
import Dashboard from './components/Dashboard';

const DEFAULT_XML = `
<files>
<file name="adobe-photoshop-7.0_202408_archive.torrent" source="metadata">
<btih>f062a64b849a7f07f3f215138426ccf0ab21c31c</btih>
<mtime>1764487768</mtime>
<size>8241</size>
<md5>2dd1b31668d3236cae229ce670411b00</md5>
<format>Archive BitTorrent</format>
</file>
<file name="photoshop 7.0.iso" source="original">
<mtime>1722696822</mtime>
<size>169771008</size>
<md5>cdd9159559e0b65d333486c837393ad9</md5>
<format>ISO Image</format>
<filecount>22</filecount>
</file>
</files>
`.trim();

const App: React.FC = () => {
  const [xmlInput, setXmlInput] = useState(DEFAULT_XML);
  const [manifest, setManifest] = useState<ManifestData | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const parsed = parseManifestXML(xmlInput);
      setManifest(parsed);
    } catch (e) {
      console.error("Failed to parse initial XML", e);
    }
  }, [xmlInput]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || !manifest || isTyping) return;

    const userMsg = userInput.trim();
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setUserInput('');
    setIsTyping(true);

    const response = await analyzeManifestWithAI(manifest, userMsg);
    setChatHistory(prev => [...prev, { role: 'assistant', content: response }]);
    setIsTyping(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            RetroArchive Explorer
          </h1>
          <p className="text-zinc-400 mt-1">Visualize and analyze legacy software manifests with AI.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setXmlInput(DEFAULT_XML)}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg transition-colors text-sm font-medium"
          >
            Reset Manifest
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Manifest Input & Data Section */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* XML Input Area */}
          <section className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            <div className="bg-zinc-800/50 px-6 py-3 border-b border-zinc-800 flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-300">Paste Manifest XML</span>
              <span className="text-xs text-zinc-500 uppercase tracking-widest">IA Format Support</span>
            </div>
            <textarea
              value={xmlInput}
              onChange={(e) => setXmlInput(e.target.value)}
              placeholder="Paste your <files> XML here..."
              className="w-full h-48 bg-transparent text-zinc-300 p-6 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all resize-none"
            />
          </section>

          {/* Stats & Dashboard */}
          {manifest && (
            <section>
              <div className="mb-6 flex items-center gap-2">
                <i className="fa-solid fa-chart-line text-blue-400"></i>
                <h2 className="text-xl font-bold">Insights Dashboard</h2>
              </div>
              <Dashboard data={manifest} />
            </section>
          )}

          {/* File List Table */}
          {manifest && (
            <section className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-800 bg-zinc-800/20">
                <h2 className="text-lg font-semibold">File Explorer</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-800/50 text-zinc-400 text-xs uppercase tracking-widest font-bold">
                      <th className="px-6 py-4">Filename</th>
                      <th className="px-6 py-4">Format</th>
                      <th className="px-6 py-4">Source</th>
                      <th className="px-6 py-4 text-right">Size</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800 text-sm">
                    {manifest.files.map((file, idx) => (
                      <tr key={idx} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="px-6 py-4 font-medium text-zinc-200 truncate max-w-xs">{file.name}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 bg-zinc-800 text-zinc-400 rounded-md text-[10px] uppercase font-bold border border-zinc-700">
                            {file.format}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-zinc-500 italic">{file.source}</td>
                        <td className="px-6 py-4 text-right text-zinc-300 tabular-nums">
                          {formatBytes(file.size || 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>

        {/* AI Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-4 h-[calc(100vh-200px)] sticky top-8">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col h-full shadow-2xl">
            <div className="p-4 border-b border-zinc-800 bg-blue-600/10 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                <i className="fa-solid fa-robot"></i>
              </div>
              <div>
                <h3 className="font-bold text-zinc-100">Preservation AI</h3>
                <p className="text-[10px] text-zinc-400 uppercase tracking-tighter">Powered by Gemini 3</p>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {chatHistory.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <i className="fa-solid fa-comments text-4xl text-zinc-700"></i>
                  <p className="text-zinc-500 text-sm">
                    Ask me about the archive contents, formats, or suggest missing pieces.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {['Summarize content', 'Is it complete?', 'Format list'].map(suggestion => (
                      <button 
                        key={suggestion}
                        onClick={() => {
                           setUserInput(suggestion);
                           // Auto send or wait for user? Let's wait for better control.
                        }}
                        className="text-[10px] px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 rounded-full transition-colors border border-zinc-700"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-zinc-800 text-zinc-200 border border-zinc-700'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-zinc-800 border border-zinc-700 px-4 py-3 rounded-2xl">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-4 border-t border-zinc-800">
              <div className="relative">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Ask Preservation AI..."
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl pl-4 pr-12 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all text-zinc-200"
                />
                <button 
                  type="submit"
                  disabled={isTyping || !userInput.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:opacity-50 transition-all text-white"
                >
                  <i className="fa-solid fa-paper-plane text-xs"></i>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <footer className="mt-12 pt-8 border-t border-zinc-900 text-center text-zinc-500 text-xs">
        <p>&copy; 2024 RetroArchive Explorer &bull; Preserving Digital History with Intelligence</p>
      </footer>
    </div>
  );
};

export default App;
