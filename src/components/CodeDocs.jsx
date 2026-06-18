import { useState, useMemo, useEffect } from 'react';
import { codeDocs } from '../data/codeDocs.js';

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'JSX', label: 'JSX' },
  { id: 'JavaScript', label: 'JavaScript' },
  { id: 'Module', label: 'Imports' },
  { id: 'CSS', label: 'CSS' },
  { id: 'HTML', label: 'HTML' },
  { id: 'JSON', label: 'JSON' },
  { id: 'comment', label: 'Comments' },
];

const KIND_COLORS = {
  Entry: '#06ffa5',
  Component: '#00d4ff',
  Library: '#ffb347',
  Style: '#ff4d6d',
  Config: '#7c3aed',
  HTML: '#7c3aed',
};

export default function CodeDocs({ onBack }) {
  const [activeFile, setActiveFile] = useState(codeDocs[0].path);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // Scroll to top when switching files
  useEffect(() => {
    document.querySelector('.codedocs-content')?.scrollTo({ top: 0 });
    setSearch('');
    setFilter('all');
  }, [activeFile]);

  // Find current file data
  const currentFile = useMemo(
    () => codeDocs.find((f) => f.path === activeFile),
    [activeFile]
  );

  // Filtered rows
  const filteredRows = useMemo(() => {
    if (!currentFile) return [];
    const q = search.toLowerCase().trim();
    return currentFile.rows.filter((row) => {
      // Category filter
      if (filter !== 'all') {
        if (filter === 'comment') {
          if (!row.cat.toLowerCase().includes('comment')) return false;
        } else if (row.cat !== filter) {
          return false;
        }
      }
      // Search filter
      if (q) {
        const haystack = (row.code + ' ' + row.desc).toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [currentFile, search, filter]);

  // Stats for the current file
  const stats = useMemo(() => {
    if (!currentFile) return null;
    const counts = {};
    currentFile.rows.forEach((r) => {
      const key = r.cat.includes('comment') ? 'Comment' : r.cat;
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [currentFile]);

  // Group files by kind for the sidebar
  const filesByKind = useMemo(() => {
    const groups = {};
    codeDocs.forEach((f) => {
      groups[f.kind] = groups[f.kind] || [];
      groups[f.kind].push(f);
    });
    return groups;
  }, []);

  const totalLines = codeDocs.reduce((sum, f) => sum + f.totalLines, 0);

  return (
    <div className="codedocs-page">

      {/* ── TOP BAR ── */}
      <div className="codedocs-topbar">
        <button className="back-btn" onClick={onBack}>← Back to TechBot</button>
        <div className="codedocs-title">
          📚 Line-by-Line Code Documentation
        </div>
        <div className="codedocs-stat">
          <strong>{codeDocs.length}</strong> files · <strong>{totalLines.toLocaleString()}</strong> lines
        </div>
      </div>

      <div className="codedocs-layout">

        {/* ── SIDEBAR: FILE PICKER ── */}
        <aside className="codedocs-sidebar">
          <div className="sidebar-heading">Source Files</div>
          {Object.entries(filesByKind).map(([kind, files]) => (
            <div key={kind} className="file-group">
              <div className="file-group-label" style={{ color: KIND_COLORS[kind] || 'var(--text2)' }}>
                {kind}
              </div>
              {files.map((f) => (
                <button
                  key={f.path}
                  className={`file-item ${f.path === activeFile ? 'active' : ''}`}
                  onClick={() => setActiveFile(f.path)}
                  title={f.description}
                >
                  <span className="file-name">{f.path.split('/').pop()}</span>
                  <span className="file-lines">{f.totalLines}</span>
                </button>
              ))}
            </div>
          ))}
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main className="codedocs-content">

          {/* File header */}
          <div className="file-header">
            <div className="file-header-top">
              <code className="file-path">{currentFile.path}</code>
              <span className="file-kind-pill" style={{ background: (KIND_COLORS[currentFile.kind] || '#888') + '22', color: KIND_COLORS[currentFile.kind] || 'var(--text2)' }}>
                {currentFile.kind}
              </span>
            </div>
            <p className="file-description">{currentFile.description}</p>

            {/* Mini stats bar */}
            {stats && (
              <div className="file-stats">
                <div className="file-stat">
                  <div className="num">{currentFile.totalLines}</div>
                  <div className="lbl">Total</div>
                </div>
                {Object.entries(stats).map(([cat, count]) => (
                  <div key={cat} className="file-stat">
                    <div className="num">{count}</div>
                    <div className="lbl">{cat}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="codedocs-controls">
            <input
              type="text"
              className="cd-search"
              placeholder="🔍 Search code or descriptions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="cd-filters">
              {CATEGORY_FILTERS.map((f) => (
                <button
                  key={f.id}
                  className={`cd-filter ${filter === f.id ? 'active' : ''}`}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Visible count */}
          <div className="visible-count">
            Showing <strong>{filteredRows.length}</strong> of {currentFile.totalLines} lines
          </div>

          {/* Code table */}
          <div className="cd-table-wrap">
            {filteredRows.length === 0 ? (
              <div className="cd-empty">No lines match your search.</div>
            ) : (
              <table className="cd-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Type</th>
                    <th>Code</th>
                    <th>What it does</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => (
                    <tr key={row.n} className={row.cls}>
                      <td className="line-num">{row.n}</td>
                      <td className="cat-cell">
                        <span className="cat-pill">{row.cat}</span>
                      </td>
                      <td className="code-cell">
                        <pre>{row.code || '\u00A0'}</pre>
                      </td>
                      <td
                        className="desc-cell"
                        dangerouslySetInnerHTML={{ __html: row.desc }}
                      />
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
