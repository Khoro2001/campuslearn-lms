import React, { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { Field, PageHead, useAction } from '../ui';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ firstName: user.firstName, lastName: user.lastName, bio: user.bio || '' });
  const [p, setP] = useState({ current: '', password: '', confirm: '' });
  const a1 = useAction();
  const a2 = useAction();
  const saveProfile = (e) => { e.preventDefault(); a1.run(async () => setUser(await api('updateProfile', f)), 'Profile saved.'); };
  const savePassword = (e) => {
    e.preventDefault();
    a2.run(async () => {
      if (p.password !== p.confirm) throw new Error('The two new passwords do not match.');
      await api('changePassword', { current: p.current, password: p.password });
      setP({ current: '', password: '', confirm: '' });
    }, 'Password changed.');
  };
  return (
    <>
      <PageHead title="My profile" eyebrow={user.email} />
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveProfile} className="card space-y-4 p-5">
          <h2 className="font-display text-xl">Details</h2>
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name"><input className="input" required value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} /></Field>
            <Field label="Last name"><input className="input" required value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} /></Field>
          </div>
          {user.studentNumber && <Field label="Student number"><input className="input" disabled value={user.studentNumber} /></Field>}
          <Field label="About me"><textarea className="input" rows="4" maxLength={600} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></Field>
          {a1.view}
          <button className="btn-primary" disabled={a1.busy}>Save</button>
        </form>
        <form onSubmit={savePassword} className="card space-y-4 p-5">
          <h2 className="font-display text-xl">Change password</h2>
          <Field label="Current password"><input className="input" type="password" required autoComplete="current-password" value={p.current} onChange={(e) => setP({ ...p, current: e.target.value })} /></Field>
          <Field label="New password" hint="At least 8 characters, with a letter and a number."><input className="input" type="password" required autoComplete="new-password" value={p.password} onChange={(e) => setP({ ...p, password: e.target.value })} /></Field>
          <Field label="Confirm new password"><input className="input" type="password" required autoComplete="new-password" value={p.confirm} onChange={(e) => setP({ ...p, confirm: e.target.value })} /></Field>
          {a2.view}
          <button className="btn-primary" disabled={a2.busy}>Change password</button>
        </form>
      </div>
    </>
  );
}
