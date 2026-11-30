import LeadNote from '../models/LeadNote.js';

export class LeadNoteRepository {
  async findForLead(leadId) {
    return LeadNote.findAll({
      where: { leadId },
      order: [['noted_on', 'DESC'], ['created_at', 'DESC']],
    });
  }

  async findForLeads(leadIds) {
    if (!leadIds.length) return [];
    return LeadNote.findAll({
      where: { leadId: leadIds },
      order: [['noted_on', 'DESC'], ['created_at', 'DESC']],
    });
  }

  async findById(id) {
    return LeadNote.findByPk(id);
  }

  async create(data) {
    return LeadNote.create(data);
  }

  async destroy(note) {
    await note.destroy();
  }
}

export default new LeadNoteRepository();
