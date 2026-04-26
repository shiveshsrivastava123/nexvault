import { useState, useRef, useCallback } from 'react';
import { Upload, File, X, CheckCircle, Copy, Clock, Trash2, CloudUpload } from 'lucide-react';

function genId() {
  return 'NV-' + Math.random().toString(36).substr(2, 8).toUpperCase();
}

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [form, setForm] = useState({ name: '', desc: '', expiry: 'after-download' });
  const [errors, setErrors] = useState({});
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef();

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) { setFile(f); setForm(p => ({ ...p, name: p.name || f.name })); }
  }, []);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (f) { setFile(f); setForm(p => ({ ...p, name: p.name || f.name })); }
  };

  const validate = () => {
    const errs = {};
    if (!file) errs.file = 'Please select a file.';
    if (!form.name.trim()) errs.name = 'File name is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleUpload = () => {
    if (!validate()) return;
    setUploading(true);
    setProgress(0);
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 12 + 3;
      if (p >= 100) {
        p = 100;
        clearInterval(iv);
        setTimeout(() => {
          setUploading(false);
          const id = genId();
          setDone({ id, link: `https://nexvault.io/d/${id}`, name: form.name, size: file.size, expiry: form.expiry });
          // Save to localStorage
          const links = JSON.parse(localStorage.getItem('nv_links') || '[]');
          links.unshift({ id, title: form.name, desc: form.desc, size: file.size, expiry: form.expiry, downloads: 0, date: new Date().toISOString() });
          localStorage.setItem('nv_links', JSON.stringify(links));
        }, 400);
      }
      setProgress(Math.min(p, 100));
    }, 120);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(done.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reset = () => { setFile(null); setForm({ name: '', desc: '', expiry: 'after-download' }); setDone(null); setProgress(0); setErrors({}); };

  const fmt = (b) => b > 1e9 ? (b / 1e9).toFixed(2) + ' GB' : b > 1e6 ? (b / 1e6).toFixed(2) + ' MB' : (b / 1024).toFixed(1) + ' KB';

  return (
    <div className="min-h-screen pt-24 pb-16 px-6">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="mb-10 animate-fade-up">
          <div className="inline-flex items-center gap-2 badge badge-purple mb-4">
            <Upload size={13} /> Upload
          </div>
          <h1 className="text-4xl font-black text-white mb-2">Upload Your <span className="gradient-text">File</span></h1>
          <p className="text-gray-400">Securely upload files up to 30 GB. Get a unique download link instantly.</p>
        </div>

        {done ? (
          /* Success State */
          <div className="card animate-fade-up text-center py-10">
            <div className="w-20 h-20 rounded-full bg-green-500/15 flex items-center justify-center mx-auto mb-5">
              <CheckCircle size={40} className="text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Upload Successful!</h2>
            <p className="text-gray-400 mb-6 text-sm">Your file <strong className="text-white">{done.name}</strong> ({fmt(done.size)}) has been uploaded.</p>

            <div className="glass rounded-2xl p-4 mb-6 text-left">
              <p className="text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wider">Download Link</p>
              <div className="flex items-center gap-3">
                <code className="flex-1 text-purple-300 text-sm break-all">{done.link}</code>
                <button onClick={copyLink} className={`btn-outline px-3 py-2 text-xs ${copied ? 'text-green-400 border-green-500/40' : ''}`}>
                  {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-gray-400 mb-8">
              {done.expiry === 'after-download' ? <><Trash2 size={14} className="text-red-400" /> Deletes after first download</> : <><Clock size={14} className="text-yellow-400" /> Deletes after 24 hours</>}
            </div>

            <button onClick={reset} className="btn-primary">
              <Upload size={16} /> Upload Another File
            </button>
          </div>
        ) : (
          <div className="space-y-5 animate-fade-up delay-100">
            {/* Drop Zone */}
            <div
              className={`rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-all duration-300 ${
                dragging ? 'border-purple-500 bg-purple-500/10' : 'border-white/10 hover:border-purple-500/50 hover:bg-white/3'
              } ${errors.file ? 'border-red-500/50' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current.click()}
            >
              <input ref={inputRef} type="file" className="hidden" onChange={handleFile} />
              {file ? (
                <div className="flex items-center justify-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                    <File size={22} className="text-purple-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-white font-semibold text-sm">{file.name}</p>
                    <p className="text-gray-400 text-xs">{fmt(file.size)}</p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); setFile(null); }} className="ml-2 text-gray-500 hover:text-red-400 transition-colors">
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-purple-500/10 flex items-center justify-center mx-auto mb-4">
                    <CloudUpload size={30} className="text-purple-400" />
                  </div>
                  <p className="text-white font-semibold mb-1">Drag & drop your file here</p>
                  <p className="text-gray-400 text-sm mb-4">or click to browse</p>
                  <span className="badge badge-purple text-xs">Supports all file types · Up to 30 GB</span>
                </>
              )}
            </div>
            {errors.file && <p className="text-red-400 text-xs -mt-3">{errors.file}</p>}

            {/* Form */}
            <div className="card space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">File Name *</label>
                <input
                  className={`input-field ${errors.name ? 'border-red-500/60' : ''}`}
                  placeholder="Enter a display name for your file"
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                />
                {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</label>
                <textarea
                  className="input-field resize-none"
                  rows={3}
                  placeholder="Optional description..."
                  value={form.desc}
                  onChange={e => setForm(p => ({ ...p, desc: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Expiry Time</label>
                <select
                  className="input-field"
                  value={form.expiry}
                  onChange={e => setForm(p => ({ ...p, expiry: e.target.value }))}
                >
                  <option value="after-download">🗑️ Delete after download</option>
                  <option value="24h">⏰ Delete after 24 hours</option>
                  <option value="7d">📅 Delete after 7 days</option>
                  <option value="never">♾️ Keep indefinitely</option>
                </select>
              </div>
            </div>

            {/* Progress */}
            {uploading && (
              <div className="card">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-300 font-medium">Uploading...</span>
                  <span className="text-purple-400 font-bold">{Math.round(progress)}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            <button
              className="btn-primary w-full justify-center py-4 text-base"
              onClick={handleUpload}
              disabled={uploading}
            >
              {uploading ? <><span className="animate-spin inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></span> Uploading...</> : <><Upload size={18} /> Upload File</>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
