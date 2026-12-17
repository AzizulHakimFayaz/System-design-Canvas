import React, { useEffect, useState } from 'react';
import { Check, Palette, Settings, User, X } from 'lucide-react';
import {
  UI_THEME_OPTIONS,
  type UiThemeId,
  type WorkspaceUser,
} from '../utils/storage';

interface ProfileSettingsModalProps {
  open: boolean;
  initialTab: 'profile' | 'settings';
  currentUser: WorkspaceUser | null;
  uiTheme: UiThemeId;
  onSelectTheme: (theme: UiThemeId) => void;
  onSaveProfile: (user: WorkspaceUser) => void;
  onClose: () => void;
}

export const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({
  open,
  initialTab,
  currentUser,
  uiTheme,
  onSelectTheme,
  onSaveProfile,
  onClose,
}) => {
  const [tab, setTab] = useState<'profile' | 'settings'>(initialTab);
  const [name, setName] = useState(currentUser?.name ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [role, setRole] = useState(currentUser?.role ?? 'Systems Engineer');

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setName(currentUser?.name ?? '');
      setEmail(currentUser?.email ?? '');
      setRole(currentUser?.role ?? 'Systems Engineer');
    }
  }, [open, initialTab, currentUser]);

  if (!open) return null;

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || 'Architect';
    const cleanEmail = email.trim() || 'local@workspace.dev';
    onSaveProfile({
      id: currentUser?.id ?? `user-${Date.now().toString(36)}`,
      name: cleanName,
      email: cleanEmail,
      role,
      signedUpAt: currentUser?.signedUpAt ?? new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="settings-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-settings-title"
      onClick={onClose}
    >
      <div className="settings-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="settings-modal-header">
          <h2 id="profile-settings-title">Profile &amp; Settings</h2>
          <button
            type="button"
            className="btn btn-sm btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="settings-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'settings'}
            className={`settings-tab-btn ${tab === 'settings' ? 'is-active' : ''}`}
            onClick={() => setTab('settings')}
          >
            <Settings size={14} aria-hidden="true" />
            <span>Settings</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            className={`settings-tab-btn ${tab === 'profile' ? 'is-active' : ''}`}
            onClick={() => setTab('profile')}
          >
            <User size={14} aria-hidden="true" />
            <span>Profile</span>
          </button>
        </div>

        <div className="settings-modal-body">
          {tab === 'settings' ? (
            <>
              <div>
                <div className="settings-section-label">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Palette size={13} aria-hidden="true" />
                    <span>Workspace Appearance &amp; Theme</span>
                  </span>
                </div>
                <p style={{ margin: '0 0 12px', fontSize: 12.5, color: 'var(--text-muted)' }}>
                  RedSun is enabled by default. Choose any theme below to update the Dashboard and
                  UI instantly.
                </p>

                <div className="theme-picker-grid">
                  {UI_THEME_OPTIONS.map((opt) => {
                    const selected = uiTheme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`theme-option-card ${selected ? 'is-selected' : ''}`}
                        onClick={() => onSelectTheme(opt.id)}
                        aria-pressed={selected}
                      >
                        <div className="theme-swatch-bar" aria-hidden="true">
                          <span
                            className="theme-swatch-dot"
                            style={{ backgroundColor: opt.bgSwatch }}
                          />
                          <span
                            className="theme-swatch-dot"
                            style={{ backgroundColor: opt.surfaceSwatch }}
                          />
                          <span
                            className="theme-swatch-dot"
                            style={{ backgroundColor: opt.accentSwatch }}
                          />
                        </div>
                        <div className="theme-option-head">
                          <span className="theme-option-name">{opt.name}</span>
                          {selected && (
                            <span className="theme-option-check" aria-hidden="true">
                              <Check size={15} />
                            </span>
                          )}
                        </div>
                        <div className="theme-option-desc">{opt.tagline}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <form className="settings-profile-form" onSubmit={handleProfileSubmit}>
              <div className="settings-field">
                <label htmlFor="profile-name-input">Display name</label>
                <input
                  id="profile-name-input"
                  type="text"
                  className="settings-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                />
              </div>

              <div className="settings-field">
                <label htmlFor="profile-email-input">Email</label>
                <input
                  id="profile-email-input"
                  type="email"
                  className="settings-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@team.dev"
                />
              </div>

              <div className="settings-field">
                <label htmlFor="profile-role-select">Role</label>
                <select
                  id="profile-role-select"
                  className="settings-input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="Systems Engineer">Systems Engineer</option>
                  <option value="Forward Deployed Engineer">Forward Deployed Engineer</option>
                  <option value="Staff / Principal Architect">Staff / Principal Architect</option>
                  <option value="Backend / Platform Developer">Backend / Platform Developer</option>
                  <option value="Student / Learner">Student / Learner</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="btn btn-sm btn-ghost" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-sm btn-primary">
                  Save profile
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
