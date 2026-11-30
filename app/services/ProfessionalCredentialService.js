import credentialRepository from '../repositories/ProfessionalCredentialRepository.js';

export class ProfessionalCredentialService {
  async list(professionalId) {
    const items = await credentialRepository.findForProfessional(professionalId);
    return items.map((i) => this.toDto(i));
  }

  async create(professionalId, data) {
    const item = await credentialRepository.create({
      professionalId,
      type: data.type || 'certification',
      title: data.title,
      issuer: data.issuer || null,
      credentialUrl: data.credentialUrl || null,
      issuedYear: data.issuedYear || null,
    });
    return this.toDto(item);
  }

  async update(professionalId, itemId, data) {
    const existing = await credentialRepository.findById(itemId);
    if (!existing || existing.professionalId !== professionalId) return null;
    const item = await credentialRepository.update(itemId, data);
    return this.toDto(item);
  }

  async delete(professionalId, itemId) {
    const existing = await credentialRepository.findById(itemId);
    if (!existing || existing.professionalId !== professionalId) return false;
    return credentialRepository.delete(itemId);
  }

  toDto(item) {
    return {
      id: item.id,
      type: item.type,
      title: item.title,
      issuer: item.issuer,
      credentialUrl: item.credentialUrl,
      issuedYear: item.issuedYear,
      createdAt: item.created_at,
    };
  }
}

export default new ProfessionalCredentialService();
