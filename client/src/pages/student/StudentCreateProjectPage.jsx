import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUsers } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import ProjectForm from '../../components/ProjectForm';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import { categoryApi, projectApi, teamApi } from '../../services/api';
import { showError, showSuccess } from '../../utils/alerts';

export default function StudentCreateProjectPage() {
  const [categories, setCategories] = useState([]);
  const [teams, setTeams] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [memberEmails, setMemberEmails] = useState('');
  const [teamSaving, setTeamSaving] = useState(false);

  const navigate = useNavigate();

  const loadFormOptions = useCallback(async () => {
    setPageLoading(true);
    try {
      const [catRes, teamRes] = await Promise.all([
        categoryApi.list(),
        teamApi.listMine(),
      ]);
      setCategories(catRes.categories || []);
      setTeams(teamRes.teams || []);
    } catch (err) {
      setServerError(err.message || 'Failed to load form options.');
    } finally {
      setPageLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFormOptions();
  }, [loadFormOptions]);

  const handleCreateProject = async (formData, submitNow) => {
    setSubmitting(true);
    setServerError('');
    try {
      const res = await projectApi.create(formData);
      await showSuccess(
        submitNow ? 'Project Submitted!' : 'Draft Saved!',
        res.message
      );
      navigate(`/student/projects/${res.project._id}`);
    } catch (err) {
      setServerError(err.message || 'Failed to save project.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickCreateTeam = async (e) => {
    e.preventDefault();
    if (!teamName.trim()) {
      showError('Validation Error', 'Please enter a team name.');
      return;
    }
    setTeamSaving(true);
    try {
      const emails = memberEmails
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await teamApi.create({ teamName: teamName.trim(), memberEmails: emails });
      setTeams((prev) => [res.team, ...prev]);
      setTeamName('');
      setMemberEmails('');
      setTeamModalOpen(false);
      showSuccess('Team Created', `Team "${res.team.teamName}" is now ready to select.`);
    } catch (err) {
      showError('Team Creation Failed', err.message);
    } finally {
      setTeamSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Submit New Project"
      subtitle="Register your project proposal, team, and deliverables for the expo"
      actions={
        <button
          type="button"
          onClick={() => setTeamModalOpen(true)}
          className="btn-secondary py-2 text-xs sm:text-sm"
        >
          <FiUsers className="h-4 w-4 text-brand-600" />
          Quick Create Team
        </button>
      }
    >
      <div className="mx-auto max-w-3xl">
        <div className="card-surface p-6 sm:p-8">
          {pageLoading ? (
            <LoadingSpinner message="Loading categories and teams..." />
          ) : (
            <>
              {categories.length === 0 && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  No project categories exist yet. Please ask an Expo Administrator to
                  create categories (or run <code className="font-mono">npm run seed --prefix server</code>).
                </div>
              )}
              <ProjectForm
                categories={categories}
                teams={teams}
                onSubmit={handleCreateProject}
                loading={submitting}
                serverError={serverError}
                submitLabel="Submit Project for Review"
                allowDraft
              />
            </>
          )}
        </div>
      </div>

      <Modal
        isOpen={teamModalOpen}
        onClose={() => setTeamModalOpen(false)}
        title="Create Project Team"
        subtitle="Add teammates using their registered student email addresses"
        size="md"
      >
        <form onSubmit={handleQuickCreateTeam} className="space-y-4">
          <div>
            <label htmlFor="quick-team-name" className="input-label">
              Team Name
            </label>
            <input
              id="quick-team-name"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g., Quantum Builders"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="quick-team-emails" className="input-label">
              Teammate Emails (Optional, comma-separated)
            </label>
            <input
              id="quick-team-emails"
              value={memberEmails}
              onChange={(e) => setMemberEmails(e.target.value)}
              placeholder="teammate1@university.edu, teammate2@university.edu"
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTeamModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={teamSaving} className="btn-primary">
              {teamSaving ? 'Creating...' : 'Create Team'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
