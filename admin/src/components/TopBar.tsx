import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, Moon, Sun, ChevronRight, ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../auth';

export default function TopBar({
  title,
  dark,
  setDark,
  togglePin,
}: {
  title: string;
  dark: boolean;
  setDark: (v: boolean) => void;
  togglePin: () => void;
}) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');

  const initials = (admin?.name || 'A').split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase();

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;
    // Lightweight global jump: try design job id prefix, else fall back to professionals search.
    if (search.startsWith('job_')) navigate(`/design-jobs/${search.trim()}`);
    else if (search.startsWith('des_')) navigate(`/designs/${search.trim()}`);
    else navigate(`/professionals?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <header className="topbar">
      <button className="iconbtn menu" onClick={togglePin}><Menu /></button>
      <div className="crumb">
        <Link to="/">Home Interiors World</Link>
        <ChevronRight size={14} />
        <strong>{title}</strong>
      </div>
      <div className="top-actions">
        <form className="search" onSubmit={onSearchSubmit}>
          <Search size={17} />
          <input placeholder="Search jobs, leads, professionals…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <kbd>⏎</kbd>
        </form>
        <button className="iconbtn" title="Notifications" onClick={() => navigate('/')}><Bell /></button>
        <button className="iconbtn" title="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</button>
        <div style={{ position: 'relative' }}>
          <button className="account" onClick={() => setMenuOpen((v) => !v)}>
            <div className="avatar">{initials}</div>
            <span>{admin?.name}</span>
            <ChevronDown size={15} />
          </button>
          {menuOpen && (
            <div className="account-menu" onMouseLeave={() => setMenuOpen(false)}>
              <div className="role">{admin?.role?.replace('_', ' ')}</div>
              <button onClick={() => { setMenuOpen(false); logout(); }}><LogOut size={14} /> Log out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
