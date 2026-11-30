/**
 * Lead Service — creates leads from studio opt-ins and profile inquiries,
 * lists leads for a logged-in professional (Fix #6), and lets a professional
 * manage their own lead status (partner.md §8).
 */

import leadRepository from '../repositories/LeadRepository.js';
import leadNoteRepository from '../repositories/LeadNoteRepository.js';
import { LEAD_STATUSES } from '../support/enums.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function todayDateOnly() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

function asDateOnly(value) {
  if (value == null || value === '') return null;
  const day = String(value).slice(0, 10);
  if (!DATE_RE.test(day)) return null;
  const parsed = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return day;
}

function noteDto(note) {
  return {
    id: note.id,
    leadId: note.leadId,
    body: note.body,
    notedOn: note.notedOn,
    followUpOn: note.followUpOn || null,
    createdAt: note.createdAt || note.created_at || null,
  };
}

/** Soonest follow-up that is today or later; otherwise the most recent overdue date. */
function pickNextFollowUp(dates) {
  const today = todayDateOnly();
  const days = [...new Set(dates.map(asDateOnly).filter(Boolean))].sort();
  if (!days.length) return null;
  return days.find((day) => day >= today) || days[days.length - 1];
}

function summarizeNotes(notes) {
  if (!notes.length) return { nextFollowUpOn: null, latestNote: null };
  const newest = notes[0];
  const snippet = String(newest.body || '').trim();
  return {
    nextFollowUpOn: pickNextFollowUp(notes.map((n) => n.followUpOn)),
    latestNote: snippet ? snippet.slice(0, 120) : null,
  };
}

class ForbiddenLeadAccessError extends Error {
  constructor(message) { super(message); this.code = 'FORBIDDEN'; }
}

export class LeadService {
  async createStudioOptIn(data, { userId = null } = {}) {
    const lead = await leadRepository.create({
      professionalId: null,
      userId,
      source: 'studio_opt_in',
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      message: data.message || null,
      relatedDesignJobId: data.designJobId || null,
      status: 'new',
    });
    return this.toDto(lead);
  }

  async createProfileInquiry(data, { userId = null } = {}) {
    const lead = await leadRepository.create({
      professionalId: data.professionalId,
      userId,
      source: 'profile_inquiry',
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      message: data.message || null,
      relatedDesignJobId: null,
      status: 'new',
    });
    return this.toDto(lead);
  }

  /** Enquiries this authenticated homeowner has sent (user.md §11). */
  async listForUser(userId) {
    const leads = await leadRepository.findForUser(userId);
    return leads.map((l) => this.toDto(l));
  }

  async listForProfessional(professionalId) {
    const leads = await leadRepository.findForProfessional(professionalId);
    const ownedIds = leads.filter((l) => Number(l.professionalId) === Number(professionalId)).map((l) => l.id);
    const notes = await leadNoteRepository.findForLeads(ownedIds);
    const byLead = new Map();
    notes.forEach((note) => {
      const list = byLead.get(note.leadId) || [];
      list.push(note);
      byLead.set(note.leadId, list);
    });
    return leads.map((l) => this.toDto(l, summarizeNotes(byLead.get(l.id) || [])));
  }

  async listNotes(leadId, professionalId) {
    const lead = await this.requireOwnedLead(leadId, professionalId);
    if (!lead) return null;
    const notes = await leadNoteRepository.findForLead(lead.id);
    return notes.map(noteDto);
  }

  async addNote(leadId, professionalId, input) {
    const lead = await this.requireOwnedLead(leadId, professionalId);
    if (!lead) return null;

    const body = String(input?.body || '').trim();
    if (!body) throw new Error('Note text is required');
    if (body.length > 2000) throw new Error('Note text is too long');

    const notedOn = asDateOnly(input?.notedOn) || todayDateOnly();
    if (input?.notedOn && !asDateOnly(input.notedOn)) throw new Error('Note date is invalid');

    let followUpOn = null;
    if (input?.followUpOn) {
      followUpOn = asDateOnly(input.followUpOn);
      if (!followUpOn) throw new Error('Follow-up date is invalid');
    }

    const note = await leadNoteRepository.create({
      leadId: lead.id,
      professionalId,
      body,
      notedOn,
      followUpOn,
    });
    return noteDto(note);
  }

  async deleteNote(leadId, noteId, professionalId) {
    const lead = await this.requireOwnedLead(leadId, professionalId);
    if (!lead) return null;
    const note = await leadNoteRepository.findById(noteId);
    if (!note || Number(note.leadId) !== Number(lead.id)) return null;
    if (Number(note.professionalId) !== Number(professionalId)) throw new ForbiddenLeadAccessError('This note is not yours');
    await leadNoteRepository.destroy(note);
    return true;
  }

  async requireOwnedLead(leadId, professionalId) {
    const lead = await leadRepository.findById(leadId);
    if (!lead) return null;
    if (Number(lead.professionalId) !== Number(professionalId)) throw new ForbiddenLeadAccessError('This lead is not assigned to you');
    return lead;
  }

  /** Professional can only move the status of leads already assigned to them. */
  async updateStatusAsProfessional(leadId, professionalId, status) {
    if (!LEAD_STATUSES.includes(status)) throw new Error(`Invalid status: ${status}`);
    const lead = await leadRepository.findById(leadId);
    if (!lead) return null;
    if (lead.professionalId !== professionalId) throw new ForbiddenLeadAccessError('This lead is not assigned to you');
    const updated = await leadRepository.updateStatus(leadId, status, { changedByProfessionalId: professionalId });
    return this.toDto(updated);
  }

  toDto(lead, summary = {}) {
    return {
      id: lead.id,
      professionalId: lead.professionalId,
      userId: lead.userId || null,
      source: lead.source,
      name: lead.name,
      email: lead.email,
      phone: lead.phone || null,
      message: lead.message,
      relatedDesignJobId: lead.relatedDesignJobId,
      status: lead.status,
      createdAt: lead.createdAt || lead.created_at || null,
      nextFollowUpOn: summary.nextFollowUpOn || null,
      latestNote: summary.latestNote || null,
    };
  }
}

export { ForbiddenLeadAccessError };
export default new LeadService();
