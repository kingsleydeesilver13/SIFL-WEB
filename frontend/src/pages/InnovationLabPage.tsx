import React, { useEffect, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, ExternalLink, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SEED_PROJECTS, SIFL_ASSETS } from '../data/seedData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useRouter } from '../lib/router';
import { fetchPublicCatalog } from '../lib/siflService';
import type { DepartmentName, SiflProject } from '../types/sifl';

export const InnovationLabPage: React.FC = () => {
  const { profile, firebaseUser } = useAuth();
  const { navigate } = useRouter();
  const [projects, setProjects] = useState<SiflProject[]>(SEED_PROJECTS);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState<DepartmentName>('Science');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchPublicCatalog().then((res) => setProjects(res.projects));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitted('');
    if (!firebaseUser || !profile) {
      navigate('/login');
      return;
    }
    if (title.trim().length < 3 || description.trim().length < 10) {
      setError('Please enter a project title and a description of at least 10 characters.');
      return;
    }
    setBusy(true);
    try {
      await addDoc(collection(db, 'sifl_projects'), {
        title: title.trim(),
        description: description.trim(),
        department,
        studentName: profile.name,
        studentUid: firebaseUser.uid,
        imageUrl: imageUrl.trim() || '',
        videoUrl: videoUrl.trim() || '',
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      setTitle('');
      setDescription('');
      setImageUrl('');
      setVideoUrl('');
      setSubmitted('Project submitted! Primary Admin will review and approve it for the public Innovation Lab.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'sifl_projects');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="sifl-hero-glow min-h-screen py-12 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-white/10 pb-6">
          <p className="text-xs font-medium text-[#F59E0B]">SIFL Innovation Hub</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Student Projects & Engineering Showcase
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Approved science, engineering, and software projects built by SIFL scholars across our four departments.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {projects.map((proj) => (
            <article
              key={proj.id}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#16181F]"
            >
              <div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#101116]">
                  <img
                    src={proj.imageUrl || SIFL_ASSETS.innovationLabImg}
                    alt={proj.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#F59E0B]">
                    {proj.department} · {proj.studentName}
                  </p>
                  <h2 className="mt-1.5 font-display text-lg font-semibold text-white">{proj.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{proj.description}</p>
                </div>
              </div>
              {proj.videoUrl && (
                <div className="border-t border-white/10 px-5 py-3">
                  <a
                    href={proj.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F59E0B] hover:underline"
                  >
                    <span>Watch Project Demo</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-white/10 bg-[#16181F] p-6 sm:p-8 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <PlusCircle className="h-5 w-5 text-[#F59E0B]" />
            <h2 className="font-display text-xl font-semibold text-white">Submit Your Innovation Project</h2>
          </div>
          <p className="mt-1.5 text-xs text-zinc-400">
            {profile
              ? `Submitting as ${profile.name}. Approved projects appear on the SIFL public showcase.`
              : 'Sign in to your student portal account to submit a project for Admin approval.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300">Project Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g. Smart Irrigation IoT Node"
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as DepartmentName)}
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                >
                  <option value="Science">Science</option>
                  <option value="Art">Art</option>
                  <option value="Commercial">Commercial</option>
                  <option value="General">General</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">Project Description & Impact</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                placeholder="Describe what you built, components used, and real-world problem solved..."
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300">Image URL (optional)</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300">Demo Video URL (optional)</label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://youtube.com/..."
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}
            {submitted && (
              <p className="flex items-center gap-2 text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                {submitted}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Submitting...' : profile ? 'Submit Project for Approval' : 'Sign In to Submit Project'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
