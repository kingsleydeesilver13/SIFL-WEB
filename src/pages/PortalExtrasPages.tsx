import React, { useEffect, useState } from 'react';
import { addDoc, collection, getDocs, query, serverTimestamp, where } from 'firebase/firestore';
import { Award, CheckCircle2, ExternalLink, FileText, MessageSquare, ShieldCheck, Video } from 'lucide-react';
import { CertificateCanvas } from '../components/CertificateCanvas';
import { useAuth } from '../context/AuthContext';
import { SEED_MATERIALS, SEED_VIRTUAL_CLASSES } from '../data/seedData';
import {
  db,
  handleFirestoreError,
  OperationType,
  PRIMARY_CALL_PHONE,
  PRIMARY_WHATSAPP_PHONE,
  WHATSAPP_DIRECT_URL,
} from '../lib/firebase';
import { fetchMaterials, fetchVirtualClasses } from '../lib/siflService';
import type { CertificateRecord, MaterialItem, VirtualClass } from '../types/sifl';

export const VirtualClassPage: React.FC = () => {
  const [classes, setClasses] = useState<VirtualClass[]>(SEED_VIRTUAL_CLASSES);

  useEffect(() => {
    fetchVirtualClasses().then(setClasses);
  }, []);

  return (
    <div className="sifl-hero-glow min-h-screen py-12 text-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-6">
        <div className="border-b border-white/10 pb-5">
          <p className="text-xs font-medium text-[#F59E0B]">Live & Scheduled Tutorials</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">SIFL Virtual Classes</h1>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {classes.map((vc) => (
            <div key={vc.id} className="rounded-xl border border-white/10 bg-[#16181F] p-5 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#F59E0B]">
                  {vc.department} · {vc.subject}
                </p>
                <h2 className="mt-1 font-display text-lg font-semibold text-white">{vc.title}</h2>
                <p className="mt-1 text-xs text-zinc-400">Tutor: {vc.tutorName}</p>
                <p className="mt-2 font-mono-tabular text-xs text-zinc-300">{vc.scheduledFor}</p>
              </div>
              <a
                href={vc.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-xs font-semibold text-[#0E0F13]"
              >
                <Video className="h-4 w-4" />
                Join Classroom Link
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const MaterialsLibraryPage: React.FC = () => {
  const [materials, setMaterials] = useState<MaterialItem[]>(SEED_MATERIALS);

  useEffect(() => {
    fetchMaterials().then(setMaterials);
  }, []);

  return (
    <div className="sifl-hero-glow min-h-screen py-12 text-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-6">
        <div className="border-b border-white/10 pb-5">
          <p className="text-xs font-medium text-[#F59E0B]">Study Compendiums & Past Packs</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">Library & Tutorial Materials</h1>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {materials.map((m) => (
            <div key={m.id} className="rounded-xl border border-white/10 bg-[#16181F] p-5 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#F59E0B]">
                  {m.department} · {m.subject}
                </p>
                <h2 className="mt-1 font-display text-base font-semibold text-white">{m.title}</h2>
                {m.description && <p className="mt-2 text-xs text-zinc-400">{m.description}</p>}
              </div>
              <a
                href={m.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#F59E0B] hover:underline"
              >
                <FileText className="h-4 w-4" />
                Open Study Material
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const CertificatesPage: React.FC = () => {
  const { firebaseUser } = useAuth();
  const [certs, setCerts] = useState<CertificateRecord[]>([]);

  useEffect(() => {
    if (!firebaseUser) return;
    getDocs(query(collection(db, 'certificates'), where('userId', '==', firebaseUser.uid)))
      .then((snap) => setCerts(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as CertificateRecord[]))
      .catch(() => {});
  }, [firebaseUser]);

  return (
    <div className="sifl-hero-glow min-h-screen py-12 text-white">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
        <div className="border-b border-white/10 pb-5">
          <p className="text-xs font-medium text-[#F59E0B]">SIFL Academic Credentials</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white flex items-center gap-2">
            <Award className="h-6 w-6 text-[#F59E0B]" />
            Your Mock Certificates
          </h1>
        </div>
        {certs.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#16181F] p-8 text-center text-sm text-zinc-400">
            Complete a Mock CBT exam to generate and download your official signed SIFL certificate.
          </div>
        ) : (
          <div className="space-y-8">
            {certs.map((c) => (
              <div key={c.id} className="rounded-2xl border border-white/10 bg-[#16181F] p-6">
                <CertificateCanvas certificate={c} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const SupportPage: React.FC = () => {
  const { profile, firebaseUser } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !profile) return;
    try {
      await addDoc(collection(db, 'supportTickets'), {
        userId: firebaseUser.uid,
        name: profile.name,
        email: profile.email,
        phone: profile.phone || '',
        subject: subject.trim(),
        message: message.trim(),
        status: 'open',
        createdAt: serverTimestamp(),
      });
      setSubject('');
      setMessage('');
      setSent(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'supportTickets');
    }
  };

  return (
    <div className="sifl-hero-glow min-h-screen py-12 text-white">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="rounded-2xl border border-white/10 bg-[#16181F] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-[#F59E0B]" />
            <h1 className="font-display text-2xl font-bold text-white">SIFL Support & Admission Desk</h1>
          </div>
          <p className="text-xs text-zinc-400">
            Calls: {PRIMARY_CALL_PHONE} · WhatsApp: {PRIMARY_WHATSAPP_PHONE} ·{' '}
            <a href={WHATSAPP_DIRECT_URL} target="_blank" rel="noopener noreferrer" className="text-[#F59E0B] underline">
              Direct WhatsApp
            </a>
          </p>
          <form onSubmit={submitTicket} className="space-y-4">
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject (e.g. UNILAG Post-UTME Document Upload)"
              className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe how our team can assist you..."
              className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
            />
            {sent && (
              <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Support ticket logged for SIFL Administration review.
              </p>
            )}
            <button
              type="submit"
              disabled={!profile}
              className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] disabled:opacity-50 cursor-pointer"
            >
              {profile ? 'Send Support Request' : 'Sign In to Submit Ticket'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export const PaymentsDormantPage: React.FC = () => {
  return (
    <div className="sifl-hero-glow min-h-screen flex items-center justify-center px-4 py-12 text-white">
      <div className="max-w-lg rounded-2xl border border-white/10 bg-[#16181F] p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#0E0F13]">
          <ShieldCheck className="h-6 w-6 text-[#F59E0B]" />
        </div>
        <p className="font-mono-tabular text-xs font-semibold text-[#F59E0B]">PAYMENT GATEWAY: NILL / DORMANT</p>
        <h1 className="font-display text-2xl font-bold text-white">Free JAMB Tutorial & WhatsApp Checkout</h1>
        <p className="text-sm leading-relaxed text-zinc-400">
          Paystack online billing is intentionally dormant. All JAMB CBT Practice and Department Mock tutorials are free for enrolled SIFL students, and Gadgets/Hostel orders check out directly via WhatsApp ({PRIMARY_WHATSAPP_PHONE}) or Calls ({PRIMARY_CALL_PHONE}).
        </p>
      </div>
    </div>
  );
};
