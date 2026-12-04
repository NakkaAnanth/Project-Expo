import { useCallback, useEffect, useState } from 'react';
import { FiUserPlus, FiUsers } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import useAuth from '../../hooks/useAuth';
import { authApi, teamApi } from '../../services/api';
import { validateProfileForm } from '../../utils/validators';
import { showError, showSuccess } from '../../utils/alerts';

export default function StudentProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    registrationNumber: '',
    department: '',
    semester: '1',
    currentPassword: '',
    newPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [myTeams, setMyTeams] = useState([]);
  const [availableTeams, setAvailableTeams] = useState([]);
  const [teamsLoading, setTeamsLoading] = useState(true);
  const [teamError, setTeamError] = useState('');

  const [newTeamName, setNewTeamName] = useState('');
  const [memberEmailsInput, setMemberEmailsInput] = useState('');
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [addMemberEmailByTeam, setAddMemberEmailByTeam] = useState({});

  useEffect(() => {
    if (user) {
      setProfileForm((prev) => ({
        ...prev,
        name: user.name || '',
        phone: user.phone || '',
        registrationNumber: user.profile?.registrationNumber || '',
        department: user.profile?.department || '',
        semester: String(user.profile?.semester || 1),
      }));
    }
  }, [user]);

  const loadTeams = useCallback(async () => {
    setTeamsLoading(true);
    setTeamError('');
    try {
      const [mineRes, availRes] = await Promise.all([
        teamApi.listMine(),
        teamApi.listAvailable(),
      ]);
      setMyTeams(mineRes.teams || []);
      setAvailableTeams(availRes.teams || []);
    } catch (err) {
      setTeamError(err.message || 'Failed to load teams.');
    } finally {
      setTeamsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const validationErrors = validateProfileForm(profileForm, 'student');
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSavingProfile(true);
    try {
      await authApi.updateProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
        registrationNumber: profileForm.registrationNumber.trim(),
        department: profileForm.department.trim(),
        semester: Number(profileForm.semester),
        ...(profileForm.newPassword
          ? {
              currentPassword: profileForm.currentPassword,
              newPassword: profileForm.newPassword,
            }
          : {}),
      });
      await refreshUser();
      setProfileForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      showSuccess('Profile Updated', 'Your student profile has been saved.');
    } catch (err) {
      showError('Update Failed', err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!newTeamName.trim()) {
      showError('Team Name Required', 'Please provide a team name.');
      return;
    }
    setCreatingTeam(true);
    try {
      const emails = memberEmailsInput
        .split(',')
        .map((email) => email.trim())
        .filter(Boolean);
      await teamApi.create({
        teamName: newTeamName.trim(),
        memberEmails: emails,
      });
      setNewTeamName('');
      setMemberEmailsInput('');
      await loadTeams();
      showSuccess('Team Created', 'Your new project team is ready.');
    } catch (err) {
      showError('Failed to Create Team', err.message);
    } finally {
      setCreatingTeam(false);
    }
  };

  const handleJoinTeam = async (teamId) => {
    try {
      const res = await teamApi.join(teamId);
      await loadTeams();
      showSuccess('Joined Team', res.message);
    } catch (err) {
      showError('Could Not Join Team', err.message);
    }
  };

  const handleAddMember = async (teamId) => {
    const email = (addMemberEmailByTeam[teamId] || '').trim();
    if (!email) {
      showError('Email Required', 'Enter the student email address to invite.');
      return;
    }
    try {
      const res = await teamApi.addMember(teamId, email);
      setAddMemberEmailByTeam((prev) => ({ ...prev, [teamId]: '' }));
      await loadTeams();
      showSuccess('Member Added', res.message);
    } catch (err) {
      showError('Could Not Add Member', err.message);
    }
  };

  const myTeamIds = new Set(myTeams.map((t) => t._id));
  const joinableTeams = availableTeams.filter((t) => !myTeamIds.has(t._id));

  return (
    <DashboardLayout
      title="Student Profile & Teams"
      subtitle="Manage your academic profile, password, and project teams"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="card-surface p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Academic Profile
          </h2>
          <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
            <div>
              <label className="input-label">Full Name</label>
              <input
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, name: e.target.value }))
                }
                className="input-field"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="input-label">Email Address</label>
              <input value={user?.email || ''} disabled className="input-field" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="input-label">Phone</label>
                <input
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="input-label">Registration No.</label>
                <input
                  value={profileForm.registrationNumber}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      registrationNumber: e.target.value,
                    }))
                  }
                  className="input-field"
                />
                {errors.registrationNumber && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.registrationNumber}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="input-label">Department</label>
                <input
                  value={profileForm.department}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, department: e.target.value }))
                  }
                  className="input-field"
                />
                {errors.department && (
                  <p className="mt-1 text-xs text-rose-600">{errors.department}</p>
                )}
              </div>
              <div>
                <label className="input-label">Semester</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={profileForm.semester}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, semester: e.target.value }))
                  }
                  className="input-field"
                />
                {errors.semester && (
                  <p className="mt-1 text-xs text-rose-600">{errors.semester}</p>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Change Password (Optional)
              </p>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <div>
                  <input
                    type="password"
                    placeholder="Current password"
                    value={profileForm.currentPassword}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        currentPassword: e.target.value,
                      }))
                    }
                    className="input-field"
                  />
                  {errors.currentPassword && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.currentPassword}
                    </p>
                  )}
                </div>
                <div>
                  <input
                    type="password"
                    placeholder="New password"
                    value={profileForm.newPassword}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, newPassword: e.target.value }))
                    }
                    className="input-field"
                  />
                  {errors.newPassword && (
                    <p className="mt-1 text-xs text-rose-600">{errors.newPassword}</p>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="btn-primary w-full"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </section>

        <section className="space-y-6 lg:col-span-7">
          <div className="card-surface p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <FiUserPlus className="h-5 w-5 text-brand-600" />
              Create New Team
            </h2>
            <form onSubmit={handleCreateTeam} className="mt-4 grid gap-3 sm:grid-cols-12">
              <input
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder="Team Name (e.g., Neural Sparks)"
                className="input-field sm:col-span-5"
              />
              <input
                value={memberEmailsInput}
                onChange={(e) => setMemberEmailsInput(e.target.value)}
                placeholder="Teammate emails (comma-separated)"
                className="input-field sm:col-span-5"
              />
              <button
                type="submit"
                disabled={creatingTeam}
                className="btn-primary sm:col-span-2"
              >
                {creatingTeam ? '...' : 'Create'}
              </button>
            </form>
          </div>

          <div className="card-surface p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <FiUsers className="h-5 w-5 text-brand-600" />
              My Teams ({myTeams.length})
            </h2>

            <ErrorMessage message={teamError} onRetry={loadTeams} />

            {teamsLoading ? (
              <LoadingSpinner message="Loading teams..." />
            ) : myTeams.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                You are not a member of any team yet.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {myTeams.map((team) => {
                  const isLeader = team.leader?._id === user?._id;
                  return (
                    <div
                      key={team._id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-bold text-slate-900">{team.teamName}</h3>
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                          Leader: {team.leader?.name}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {team.members?.map((m) => (
                          <span
                            key={m._id}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700"
                          >
                            {m.name} ({m.email})
                          </span>
                        ))}
                      </div>
                      {isLeader && (
                        <div className="mt-3 flex gap-2">
                          <input
                            value={addMemberEmailByTeam[team._id] || ''}
                            onChange={(e) =>
                              setAddMemberEmailByTeam((prev) => ({
                                ...prev,
                                [team._id]: e.target.value,
                              }))
                            }
                            placeholder="Add student by email..."
                            className="input-field py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddMember(team._id)}
                            className="btn-secondary py-1.5 text-xs"
                          >
                            Add Member
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {joinableTeams.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="text-sm font-bold text-slate-800">Join an Existing Team</h3>
                <div className="mt-3 space-y-2">
                  {joinableTeams.slice(0, 5).map((team) => (
                    <div
                      key={team._id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{team.teamName}</p>
                        <p className="text-xs text-slate-500">
                          Leader: {team.leader?.name} • {team.members?.length || 1} member(s)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleJoinTeam(team._id)}
                        className="btn-secondary py-1.5 text-xs"
                      >
                        Join Team
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
