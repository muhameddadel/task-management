import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  createUser,
  getUser,
  getUsers,
  updateUser,
  type User,
  type UserInput,
} from './usersApi';

type UserForm = {
  name: string;
  email: string;
  password: string;
};

const emptyForm: UserForm = { name: '', email: '', password: '' };

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function formatDate(date?: string) {
  if (!date) return '—';
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? '—'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(parsed);
}

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadUsers() {
    setIsLoading(true);
    setError('');
    try {
      setUsers(await getUsers());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load users.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter(
      (user) =>
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query),
    );
  }, [search, users]);

  function openCreateForm() {
    setActiveUser(null);
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setIsFormOpen(true);
  }

  async function openUser(id: string) {
    setError('');
    try {
      setActiveUser(await getUser(id));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load user.');
    }
  }

  function openEditForm(user: User) {
    setEditingId(user.id);
    setForm({ name: user.name, email: user.email, password: '' });
    setError('');
    setIsFormOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setNotice('');

    const input: UserInput = {
      name: form.name.trim(),
      email: form.email.trim(),
      ...(form.password ? { password: form.password } : {}),
    };

    try {
      if (editingId) {
        const updated = await updateUser(editingId, input);
        setUsers((current) =>
          current.map((user) => (user.id === updated.id ? updated : user)),
        );
        setActiveUser(updated);
        setNotice('User details updated.');
      } else {
        const created = await createUser({ ...input, password: form.password });
        setUsers((current) => [created, ...current]);
        setActiveUser(created);
        setNotice('User added successfully.');
      }
      setIsFormOpen(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save user.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Taskflow home">
          <span className="brand-mark">t</span>
          <span>taskflow</span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="navigation" aria-label="Main navigation">
          <a className="nav-item" href="#overview">
            <span className="nav-icon">⌂</span> Overview
          </a>
          <a className="nav-item" href="#tasks">
            <span className="nav-icon">▤</span> My tasks
          </a>
          <a className="nav-item active" href="#people" aria-current="page">
            <span className="nav-icon">♙</span> People
            <span className="nav-count">{users.length}</span>
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✳</div>
            <strong>Need a hand?</strong>
            <span>Your team is just a message away.</span>
            <button type="button" className="text-button">Contact support <span>↗</span></button>
          </div>
          <div className="profile">
            <div className="profile-avatar">JD</div>
            <div className="profile-copy"><strong>Jamie Davis</strong><span>Workspace admin</span></div>
            <span className="profile-menu">···</span>
          </div>
        </div>
      </aside>

      <section className="main-panel" id="people">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-divider">/</span><strong>People</strong></div>
          <div className="topbar-right">
            <span>Team workspace</span>
            <button type="button" className="notification-button" aria-label="Notifications">♧<i /></button>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> YOUR TEAM</div>
              <h1>People <span className="title-count">{users.length}</span></h1>
              <p className="page-description">Manage the people who make great work happen.</p>
            </div>
            <button className="primary-button" type="button" onClick={openCreateForm}>
              <span className="plus">+</span> Add a person
            </button>
          </div>

          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-icon people-icon">♙</div>
              <div><span className="stat-label">Total people</span><strong>{users.length}</strong></div>
              <span className="stat-note">In your workspace</span>
            </div>
            <div className="stat-card">
              <div className="stat-icon active-icon">✦</div>
              <div><span className="stat-label">Latest addition</span><strong className="latest-date">{formatDate(users[0]?.createdAt)}</strong></div>
              <span className="stat-note">Most recent profile</span>
            </div>
            <div className="stat-card invite-card">
              <div className="invite-avatars">
                {users.slice(0, 3).map((user, index) => (
                  <span className={`mini-avatar avatar-${index % 3}`} key={user.id}>{initials(user.name)}</span>
                ))}
                {users.length === 0 && <span className="mini-avatar avatar-0">?</span>}
              </div>
              <div><span className="stat-label">Your team</span><strong className="team-caption">Good things are built together.</strong></div>
              <button type="button" className="small-link" onClick={openCreateForm}>Invite someone <span>→</span></button>
            </div>
          </div>

          {error && !isFormOpen && <div className="alert error-alert" role="alert">{error}<button type="button" onClick={() => void loadUsers()}>Try again</button></div>}
          {notice && <div className="alert success-alert" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}

          <section className="people-card">
            <div className="card-heading">
              <div><h2>All people <span className="heading-count">{users.length}</span></h2><p>A list of everyone in your workspace.</p></div>
              <label className="search-box">
                <span aria-hidden="true">⌕</span>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search people..." aria-label="Search people" />
              </label>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>PERSON</th><th>EMAIL ADDRESS</th><th>DATE ADDED</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {isLoading ? (
                    <tr><td className="table-message" colSpan={4}>Loading your people...</td></tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr><td className="table-message" colSpan={4}>{search ? 'No people match your search.' : 'No people yet. Add your first team member to get started.'}</td></tr>
                  ) : filteredUsers.map((user, index) => (
                    <tr key={user.id}>
                      <td><button type="button" className="person-cell" onClick={() => void openUser(user.id)}>
                        <span className={`person-avatar avatar-${index % 4}`}>{initials(user.name)}</span>
                        <span className="person-name">{user.name}</span>
                      </button></td>
                      <td className="email-cell">{user.email}</td>
                      <td className="date-cell">{formatDate(user.createdAt)}</td>
                      <td className="row-action"><button type="button" onClick={() => void openUser(user.id)} aria-label={`View ${user.name}`}>View <span>↗</span></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <footer className="table-footer"><span>Showing <strong>{filteredUsers.length}</strong> of <strong>{users.length}</strong> people</span><span className="footer-live"><i /> Live data</span></footer>
          </section>
          <footer className="page-footer"><span>© {new Date().getFullYear()} Taskflow, Inc.</span><span>Made for teams that do <span className="footer-heart">♥</span> great work</span></footer>
        </div>
      </section>

      {activeUser && !isFormOpen && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveUser(null); }}>
          <section className="dialog detail-dialog" role="dialog" aria-modal="true" aria-labelledby="detail-title">
            <button type="button" className="close-button" onClick={() => setActiveUser(null)} aria-label="Close">×</button>
            <div className="detail-avatar">{initials(activeUser.name)}</div>
            <div className="eyebrow"><span className="eyebrow-line" /> TEAM MEMBER</div>
            <h2 id="detail-title">{activeUser.name}</h2>
            <p className="detail-email">{activeUser.email}</p>
            <div className="detail-meta"><span>Added to workspace</span><strong>{formatDate(activeUser.createdAt)}</strong></div>
            <div className="dialog-actions">
              <button type="button" className="secondary-button" onClick={() => { setActiveUser(null); }}>Close</button>
              <button type="button" className="primary-button" onClick={() => openEditForm(activeUser)}>Edit details</button>
            </div>
          </section>
        </div>
      )}

      {isFormOpen && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSaving) setIsFormOpen(false); }}>
          <section className="dialog form-dialog" role="dialog" aria-modal="true" aria-labelledby="form-title">
            <button type="button" className="close-button" onClick={() => setIsFormOpen(false)} aria-label="Close" disabled={isSaving}>×</button>
            <div className="eyebrow"><span className="eyebrow-line" /> PEOPLE</div>
            <h2 id="form-title">{editingId ? 'Edit person' : 'Add a person'}</h2>
            <p className="dialog-description">{editingId ? 'Update this team member’s details.' : 'Create a profile for someone on your team.'}</p>
            {error && <div className="alert error-alert form-alert" role="alert">{error}</div>}
            <form onSubmit={handleSubmit}>
              <label className="field-label">Full name
                <input autoFocus required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Alex Morgan" />
              </label>
              <label className="field-label">Email address
                <input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="alex@company.com" />
              </label>
              <label className="field-label">{editingId ? 'New password (optional)' : 'Password'}
                <input required={!editingId} minLength={8} type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={editingId ? 'Leave blank to keep current password' : 'At least 8 characters'} />
              </label>
              <div className="dialog-actions">
                <button type="button" className="secondary-button" onClick={() => setIsFormOpen(false)} disabled={isSaving}>Cancel</button>
                <button type="submit" className="primary-button" disabled={isSaving}>{isSaving ? 'Saving...' : editingId ? 'Save changes' : 'Add person'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
