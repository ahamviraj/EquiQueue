'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  FolderKanban,
  GraduationCap,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { Card, PageTitle } from '@/components/dashboard/parts';
import { setPrefs, usePrefs } from '@/lib/prefs';
import { updateUser, useUser } from '@/lib/session';
import { useRoom } from '@/lib/useRoom';

type SettingsTab = 'project' | 'profile' | 'preferences';

const TABS: { id: SettingsTab; label: string; icon: typeof FolderKanban }[] = [
  { id: 'project', label: 'Project Settings', icon: FolderKanban },
  { id: 'profile', label: 'User Profile', icon: UserIcon },
  { id: 'preferences', label: 'Workspace & Accessibility', icon: Sliders },
];

const INPUT_CLS =
  'min-h-[44px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-3.5 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none';

const STUDENT_VERIFIED_KEY = 'equiqueue-student-verified';

function validateWeeklyHours(raw: string): { valid: true; value: number } | { valid: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter weekly free hours between 1 and 80.' };
  }
  const num = Number(trimmed);
  if (Number.isNaN(num) || num < 1 || num > 80) {
    return { valid: false, error: 'Weekly free hours must be between 1 and 80.' };
  }
  return { valid: true, value: num };
}

function SavedBadge({ message }: { message: string }) {
  if (!message) return null;
  return (
    <span role="status" className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-lime-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-lime-deep)]">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      {message}
    </span>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onToggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--sunken)]/60 px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[var(--fg)]">{label}</p>
        <p className="text-xs text-[var(--muted)]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
          checked
            ? 'border-[var(--btn)] bg-[var(--btn)]'
            : 'border-[var(--border-hairline)] bg-[var(--card)]'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full transition-transform ${
            checked ? 'translate-x-6 bg-white' : 'translate-x-1 bg-[var(--muted)]'
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const user = useUser();
  const prefs = usePrefs();
  const { room, activeMember, persist, resetDemo, switchToLeader } = useRoom();

  const [tab, setTab] = useState<SettingsTab>('project');

  // Project form state
  const [projectTitle, setProjectTitle] = useState('');
  const [projectBrief, setProjectBrief] = useState('');
  const [deadline, setDeadline] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [projectFeedback, setProjectFeedback] = useState('');
  const [projectTitleError, setProjectTitleError] = useState('');
  const [quickHoursError, setQuickHoursError] = useState('');

  // Profile form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberDesignation, setMemberDesignation] = useState('');
  const [weeklyFreeHours, setWeeklyFreeHours] = useState('8');
  const [profileFeedback, setProfileFeedback] = useState('');
  const [firstNameError, setFirstNameError] = useState('');
  const [lastNameError, setLastNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [profileHoursError, setProfileHoursError] = useState('');

  // Student verification state (simulated)
  const [studentIdInput, setStudentIdInput] = useState('');
  const [studentVerified, setStudentVerified] = useState(false);
  const [studentMsg, setStudentMsg] = useState('');

  // Preferences feedback
  const [prefsFeedback, setPrefsFeedback] = useState('');

  const timersRef = useRef<number[]>([]);
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STUDENT_VERIFIED_KEY);
      if (!raw) return;
      if (raw === 'true') {
        setStudentVerified(true);
        return;
      }
      const parsed = JSON.parse(raw) as { verified?: boolean; id?: string };
      if (parsed?.verified) {
        setStudentVerified(true);
        if (parsed.id) {
          setStudentIdInput(parsed.id);
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  const flash = (setter: (msg: string) => void, text = 'Saved!') => {
    setter(text);
    const id = window.setTimeout(() => setter(''), 2500);
    timersRef.current.push(id);
  };

  useEffect(() => {
    if (!room) return;
    setProjectTitle(room.projectTitle);
    setProjectBrief(room.projectBrief);
    setDeadline(room.deadline);
  }, [room]);

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setEmail(user.email);
  }, [user]);

  useEffect(() => {
    if (!activeMember) return;
    setMemberName(activeMember.name);
    setMemberDesignation(activeMember.designation);
    setWeeklyFreeHours(String(activeMember.weeklyFreeHours));
  }, [activeMember]);

  const handleSaveProject = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!room) return;
    const trimmedTitle = projectTitle.trim();
    let hasError = false;
    if (!trimmedTitle) {
      setProjectTitleError('Project title cannot be empty.');
      hasError = true;
    } else {
      setProjectTitleError('');
    }
    const hoursCheck = validateWeeklyHours(weeklyFreeHours);
    if (activeMember && !hoursCheck.valid) {
      setQuickHoursError(hoursCheck.error);
      hasError = true;
    } else {
      setQuickHoursError('');
    }
    if (hasError) return;

    persist({
      ...room,
      projectTitle: trimmedTitle,
      projectBrief: projectBrief.trim() || room.projectBrief,
      deadline: deadline || room.deadline,
      members:
        activeMember && hoursCheck.valid
          ? room.members.map((m) =>
              m.id === activeMember.id ? { ...m, weeklyFreeHours: hoursCheck.value } : m
            )
          : room.members,
    });
    flash(setProjectFeedback, 'Saved!');
  };

  const handleCopyCode = async () => {
    if (!room) return;
    try {
      await navigator.clipboard?.writeText(room.roomCode);
    } catch {
      /* clipboard may be blocked in headless/restricted contexts */
    }
    setCopiedCode(true);
    const id = window.setTimeout(() => setCopiedCode(false), 2000);
    timersRef.current.push(id);
  };

  const handleResetDemo = () => {
    resetDemo();
    flash(setProjectFeedback, 'Demo reset!');
  };

  const handleSaveProfile = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    let hasError = false;
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = email.trim();

    if (user) {
      if (!trimmedFirst) {
        setFirstNameError('First name is required.');
        hasError = true;
      } else {
        setFirstNameError('');
      }
      if (!trimmedLast) {
        setLastNameError('Last name is required.');
        hasError = true;
      } else {
        setLastNameError('');
      }
      if (!trimmedEmail) {
        setEmailError('Email address is required.');
        hasError = true;
      } else {
        setEmailError('');
      }
    }

    const hoursCheck = validateWeeklyHours(weeklyFreeHours);
    if (room && activeMember && !hoursCheck.valid) {
      setProfileHoursError(hoursCheck.error);
      hasError = true;
    } else {
      setProfileHoursError('');
    }

    if (hasError) return;

    if (user) {
      updateUser({
        firstName: trimmedFirst,
        lastName: trimmedLast,
        email: trimmedEmail,
      });
    }
    if (room && activeMember && hoursCheck.valid) {
      persist({
        ...room,
        members: room.members.map((m) =>
          m.id === activeMember.id
            ? {
                ...m,
                name: memberName.trim() || m.name,
                designation: memberDesignation.trim() || m.designation,
                weeklyFreeHours: hoursCheck.value,
              }
            : m
        ),
      });
    }
    flash(setProfileFeedback, 'Saved!');
  };

  const handleVerifyStudent = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = studentIdInput.trim();
    if (!cleaned) {
      setStudentMsg('Enter a .edu email or Student ID number to verify.');
      return;
    }
    setStudentVerified(true);
    setStudentMsg(`Verified (${cleaned}) — 100% Free Student tier active.`);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          STUDENT_VERIFIED_KEY,
          JSON.stringify({ verified: true, id: cleaned })
        );
      } catch {
        /* ignore */
      }
    }
  };

  const updatePref = (patch: Parameters<typeof setPrefs>[0]) => {
    setPrefs({ ...patch, consentDecided: true, consentPreferences: true });
    flash(setPrefsFeedback, 'Saved!');
  };

  const isLeader = activeMember?.role === 'leader';

  return (
    <div className="space-y-6">
      <PageTitle
        title="Settings"
        sub="Manage your active project room, profile, and workspace accessibility preferences."
      />

      {/* Section Tab Pills */}
      <div role="tablist" aria-label="Settings sections" className="flex flex-wrap gap-2">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
                active
                  ? 'border-[var(--btn)] bg-[var(--btn)] text-white shadow-sm'
                  : 'border-[var(--border-hairline)] bg-[var(--card)] text-[var(--muted)] hover:bg-[var(--sunken)] hover:text-[var(--fg)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Project Settings */}
      {tab === 'project' ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <Card
            title="Project room details"
            action={<SavedBadge message={projectFeedback} />}
          >
            {!isLeader && activeMember ? (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-4 py-3 text-xs text-[var(--muted)]">
                <span>Viewing as <strong className="text-[var(--fg)]">{activeMember.name}</strong> (Teammate). Switch to Leader for admin control.</span>
                <button
                  type="button"
                  onClick={switchToLeader}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--brand-lime-soft)] px-3 font-bold text-[var(--brand-lime-deep)]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Switch to Leader
                </button>
              </div>
            ) : null}

            <form onSubmit={handleSaveProject} className="space-y-4">
              <div>
                <label htmlFor="settings-project-title" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                  Project title
                </label>
                <input
                  id="settings-project-title"
                  type="text"
                  value={projectTitle}
                  onChange={(e) => {
                    setProjectTitle(e.target.value);
                    if (projectTitleError) setProjectTitleError('');
                  }}
                  placeholder="e.g. CampusPulse — Study Space & Lab Finder"
                  className={INPUT_CLS}
                />
                {projectTitleError ? (
                  <p role="alert" className="mt-1 text-xs font-semibold text-rose-500">
                    {projectTitleError}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="settings-project-brief" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                  Project brief
                </label>
                <textarea
                  id="settings-project-brief"
                  rows={3}
                  value={projectBrief}
                  onChange={(e) => setProjectBrief(e.target.value)}
                  placeholder="Describe the project goals and deliverables…"
                  className={`${INPUT_CLS} min-h-[96px] resize-y`}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="settings-project-deadline" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                    Target deadline
                  </label>
                  <input
                    id="settings-project-deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label htmlFor="settings-member-hours-quick" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                    Your weekly free hours
                  </label>
                  <input
                    id="settings-member-hours-quick"
                    type="number"
                    min={1}
                    max={80}
                    value={weeklyFreeHours}
                    onChange={(e) => {
                      setWeeklyFreeHours(e.target.value);
                      if (quickHoursError) setQuickHoursError('');
                    }}
                    className={INPUT_CLS}
                  />
                  {quickHoursError ? (
                    <p role="alert" className="mt-1 text-xs font-semibold text-rose-500">
                      {quickHoursError}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--btn)] px-6 text-sm font-semibold text-white hover:bg-[var(--btn-hover)]"
                >
                  Save project settings
                </button>
              </div>
            </form>
          </Card>

          <div className="space-y-6">
            <Card title="Room sync code">
              <p className="text-xs text-[var(--muted)]">
                Share this 6-character code with teammates to sync this room across tabs or devices.
              </p>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--sunken)] px-4 py-3">
                <span className="font-mono text-lg font-extrabold tracking-widest text-[var(--fg)]">
                  {room?.roomCode ?? '------'}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--card)] px-3.5 text-xs font-semibold text-[var(--fg)] hover:bg-[var(--brand-lime-soft)] hover:text-[var(--brand-lime-deep)]"
                >
                  {copiedCode ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copiedCode ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </Card>

            <Card title="Demo workspace">
              <p className="text-xs text-[var(--muted)]">
                Restore the original CampusPulse demo dataset, fairness baseline, and sample team tasks.
              </p>
              <button
                type="button"
                onClick={handleResetDemo}
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--sunken)] px-4 text-sm font-semibold text-[var(--fg)] hover:bg-[var(--card)]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset Demo Workspace
              </button>
            </Card>
          </div>
        </div>
      ) : null}

      {/* 2. User Profile Settings */}
      {tab === 'profile' ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <Card
            title="Account & active member profile"
            action={<SavedBadge message={profileFeedback} />}
          >
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="settings-first-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                    First name
                  </label>
                  <input
                    id="settings-first-name"
                    type="text"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (firstNameError) setFirstNameError('');
                    }}
                    className={INPUT_CLS}
                  />
                  {firstNameError ? (
                    <p role="alert" className="mt-1 text-xs font-semibold text-rose-500">
                      {firstNameError}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="settings-last-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                    Last name
                  </label>
                  <input
                    id="settings-last-name"
                    type="text"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      if (lastNameError) setLastNameError('');
                    }}
                    className={INPUT_CLS}
                  />
                  {lastNameError ? (
                    <p role="alert" className="mt-1 text-xs font-semibold text-rose-500">
                      {lastNameError}
                    </p>
                  ) : null}
                </div>
              </div>

              <div>
                <label htmlFor="settings-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                  Email address
                </label>
                <input
                  id="settings-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  className={INPUT_CLS}
                />
                {emailError ? (
                  <p role="alert" className="mt-1 text-xs font-semibold text-rose-500">
                    {emailError}
                  </p>
                ) : null}
              </div>

              {activeMember ? (
                <div className="space-y-4 border-t border-[var(--border-hairline)] pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                    Active room member ({activeMember.role === 'leader' ? 'Leader' : 'Teammate'})
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="settings-member-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                        Display name
                      </label>
                      <input
                        id="settings-member-name"
                        type="text"
                        value={memberName}
                        onChange={(e) => setMemberName(e.target.value)}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label htmlFor="settings-member-hours" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                        Weekly free hours
                      </label>
                      <input
                        id="settings-member-hours"
                        type="number"
                        min={1}
                        max={80}
                        value={weeklyFreeHours}
                        onChange={(e) => {
                          setWeeklyFreeHours(e.target.value);
                          if (profileHoursError) setProfileHoursError('');
                        }}
                        className={INPUT_CLS}
                      />
                      {profileHoursError ? (
                        <p role="alert" className="mt-1 text-xs font-semibold text-rose-500">
                          {profileHoursError}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="settings-member-designation" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                      Designation / focus
                    </label>
                    <input
                      id="settings-member-designation"
                      type="text"
                      value={memberDesignation}
                      onChange={(e) => setMemberDesignation(e.target.value)}
                      placeholder="e.g. Frontend & UI, Backend & APIs"
                      className={INPUT_CLS}
                    />
                  </div>
                </div>
              ) : null}

              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--btn)] px-6 text-sm font-semibold text-white hover:bg-[var(--btn-hover)]"
              >
                Save profile
              </button>
            </form>
          </Card>

          <Card title="Student verification">
            <div className="rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/15 to-[var(--sunken)] p-4">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[var(--status-emerald)]" aria-hidden="true" />
                <p className="font-display text-sm font-extrabold text-[var(--fg)]">100% Free for Students</p>
              </div>
              <p className="mt-1.5 text-xs text-[var(--muted)]">
                Free for Grade 11–12 &amp; university teams — verify with your Student ID or .edu email.
              </p>
              {studentVerified ? (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-lime-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-lime-deep)]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Student ID Verified
                </span>
              ) : null}
            </div>

            <form onSubmit={handleVerifyStudent} className="mt-4 space-y-3">
              <div>
                <label htmlFor="settings-student-id" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                  Student ID or .edu email
                </label>
                <input
                  id="settings-student-id"
                  type="text"
                  value={studentIdInput}
                  onChange={(e) => setStudentIdInput(e.target.value)}
                  placeholder="alex@university.edu"
                  className={INPUT_CLS}
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[var(--btn)] px-4 text-sm font-semibold text-white hover:bg-[var(--btn-hover)]"
              >
                {studentVerified ? 'Update verification' : 'Verify Student ID'}
              </button>
              {studentMsg ? <p role="status" className="text-xs font-semibold text-[var(--muted)]">{studentMsg}</p> : null}
            </form>
          </Card>
        </div>
      ) : null}

      {/* 3. Workspace & Accessibility Preferences */}
      {tab === 'preferences' ? (
        <Card
          title="Workspace & Accessibility Preferences"
          action={<SavedBadge message={prefsFeedback} />}
        >
          <div className="space-y-4">
            {/* Theme toggle */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--sunken)]/60 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-[var(--fg)]">Color theme</p>
                <p className="text-xs text-[var(--muted)]">Switch between Warm Studio Light and Dark Ink surfaces.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updatePref({ theme: 'light' })}
                  aria-pressed={prefs.theme === 'light'}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-xs font-bold ${
                    prefs.theme === 'light'
                      ? 'border-[var(--btn)] bg-[var(--btn)] text-white'
                      : 'border-[var(--border-hairline)] bg-[var(--card)] text-[var(--fg)]'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => updatePref({ theme: 'dark' })}
                  aria-pressed={prefs.theme === 'dark'}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-xs font-bold ${
                    prefs.theme === 'dark'
                      ? 'border-[var(--btn)] bg-[var(--btn)] text-white'
                      : 'border-[var(--border-hairline)] bg-[var(--card)] text-[var(--fg)]'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  Dark
                </button>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <ToggleRow
                label="Reduce motion"
                description="Minimize page transitions and animated UI effects."
                checked={prefs.reduceMotion}
                onToggle={() => updatePref({ reduceMotion: !prefs.reduceMotion })}
              />
              <ToggleRow
                label="High contrast"
                description="Increase border and text contrast for readability."
                checked={prefs.highContrast}
                onToggle={() => updatePref({ highContrast: !prefs.highContrast })}
              />
              <ToggleRow
                label="Underline links"
                description="Always show underlines on interactive text links."
                checked={prefs.underlineLinks}
                onToggle={() => updatePref({ underlineLinks: !prefs.underlineLinks })}
              />
              <ToggleRow
                label="Readable spacing"
                description="Add extra line height and letter spacing across text."
                checked={prefs.readableSpacing}
                onToggle={() => updatePref({ readableSpacing: !prefs.readableSpacing })}
              />
              <ToggleRow
                label="Custom cursor"
                description="Enable EquiQueue's studio pointer highlight on desktop."
                checked={prefs.customCursor}
                onToggle={() => updatePref({ customCursor: !prefs.customCursor })}
              />
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
