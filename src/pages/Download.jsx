import { useState } from 'react';
import { Download, Search, FileText, AlertCircle, CheckCircle, Clock, Trash2, HardDrive } from 'lucide-react';

function fmt(b) {
  if (!b) return '—';
  return b > 1e9 ? (b / 1e9).toFixed(2) + ' GB' : b > 1e6 ? (b / 1e6).toFixed(2) + ' MB' : (b / 1024).toFixed(1) + ' KB';
}

function fileIcon(name = '') {
  const ext = name.split('.').pop().toLowerCase();
  const map = { pdf: '📄', zip: '🗜️', mp4: '🎬', mov: '🎬', jpg: '🖼️', png: '🖼️', gif: '🖼️', docx: '📝', xlsx: '📊', txt: '📃' };
  return map[ext] || '📁';
}

export default function DownloadPage() {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState(null); // null | 'loading' | 'success' | 'error'
  const [progress, setProgress] = useState(0);
  const [found, setFound] = useState(null);
  const [search, setSearch] = useState('');

  const links = JSON.parse(localStorage.getItem('nv_links') || '[]');

  const filtered = links.filter(l =>
    l.title?.toLowerCase().includes(search.toLowerCase()) ||
    l.id?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDownload = (id) => {
    const val = id || input.trim();
    if (!val) { setStatus('error'); setFound(null); return; }

    const cleanId = val.includes('/d/') ? val.split('/d/')[1] : val.toUpperCase();
    const link = links.find(l => l.id === cleanId);

    setStatus('loading');
    setProgress(0);

    setTimeout(() => {
      if (!link) { setStatus('error'); setFound(null); return; }
      setFound(link);

      let p = 0;
      const iv = setInterval(() => {
        p += Math.random() * 15 + 5;
        if (p >= 100) {
          p = 100;
          clearInterval(iv);
          setStatus('success');
          // Update download count
          const updated = links.map(l => l.id === cleanId ? { ...l, downloads: (l.downloads || 0) + 1 } : l);
          localStorage.setItem('nv_links', JSON.stringify(updated));
        }
        setProgress(Math.min(p, 100));
      }, 100);
    }, 600);
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-6">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="mb-10 animate-fade-up">
          <div className="inline-flex items-center gap-2 badge badge-green mb-4">
            <Download size={13} /> Download
          </div>
          <h1 className="text-4xl font-black text-white mb-2">Download <span className="gradient-text">File</span></h1>
          <p className="text-gray-400">Enter a download link or ID to retrieve your file instantly.</p>
        </div>

        {/* Download Input Card */}
        <div className="card mb-6 animate-fade-up delay-100">
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Search size={16} className="text-purple-400" /> Enter Download Link
          </h2>
          <div className="flex gap-3">
            <input
              className="input-field flex-1"
              placeholder="Paste link or enter ID (e.g. NV-ABC123)"
              value={input}
              onChange={e => { setInput(e.target.value); setStatus(null); }}
              onKeyDown={e => e.key === 'Enter' && handleDownload()}
            />
            <button
              className="btn-success px-6 whitespace-nowrap"
              onClick={() => handleDownload()}
              disabled={status === 'loading'}
            >
              {status === 'loading'
                ? <span className="animate-spin w-4 h-4 border-2 border-black/30 border-t-black rounded-full" />
                : <><Download size={16} /> Download</>}
            </button>
          </div>

          {/* Status Messages */}
          {status === 'error' && (
            <div className="mt-4 flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/25">
              <AlertCircle size={18} className="text-red-400 flex-shrink-0" />
              <div>
                <p className="text-red-400 font-semibold text-sm">Link not found</p>
                <p className="text-red-400/70 text-xs">The link ID is invalid or the file has been deleted.</p>
              </div>
            </div>
          )}

          {(status === 'loading' || status === 'success') && found && (
            <div className="mt-4 space-y-4">
              {/* File Info */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-white/3 border border-white/8">
                <div className="w-12 h-12 rounded-xl bg-purple-500/15 flex items-center justify-center text-2xl">
                  {fileIcon(found.title)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm truncate">{found.title}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 text-xs text-gray-400"><HardDrive size={11} /> {fmt(found.size)}</span>
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      {found.expiry === 'after-download'
                        ? <><Trash2 size={11} className="text-red-400" /> Deletes after download</>
                        : <><Clock size={11} className="text-yellow-400" /> {found.expiry}</>}
                    </span>
                  </div>
                </div>
                {status === 'success' && <CheckCircle size={20} className="text-green-400 flex-shrink-0" />}
              </div>

              {/* Progress */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-gray-400">{status === 'success' ? 'Download complete' : 'Downloading...'}</span>
                  <span className="text-purple-400 font-bold">{Math.round(progress)}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>

              {status === 'success' && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                  <CheckCircle size={16} className="text-green-400" />
                  <p className="text-green-400 text-sm font-medium">File downloaded successfully!</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Available Links Table */}
        <div className="card animate-fade-up delay-200">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileText size={16} className="text-purple-400" /> Available Files
            </h2>
            <span className="badge badge-purple">{links.length} files</span>
          </div>

          <div className="relative mb-4">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              className="input-field pl-10"
              placeholder="Search by name or ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3 opacity-30">📭</div>
              <p className="text-gray-500 text-sm">{search ? 'No files match your search' : 'No files uploaded yet'}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map(link => (
                <div key={link.id} className="flex items-center gap-4 p-4 rounded-xl bg-white/3 border border-white/5 hover:border-purple-500/30 hover:bg-purple-500/5 transition-all group">
                  <div className="text-xl">{fileIcon(link.title)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{link.title}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-gray-500 font-mono">{link.id}</span>
                      <span className="text-xs text-gray-500">{fmt(link.size)}</span>
                      <span className="text-xs text-gray-500">{link.downloads || 0} downloads</span>
                    </div>
                  </div>
                  <button
                    className="btn-success px-4 py-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => { setInput(link.id); handleDownload(link.id); }}
                  >
                    <Download size={13} /> Download
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
