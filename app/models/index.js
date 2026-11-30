/**
 * Model registry + associations (like Laravel's model boot).
 */

import { User } from './User.js';
import { Admin } from './Admin.js';
import { AnonSession } from './AnonSession.js';
import { OtpCode } from './OtpCode.js';
import { Asset } from './Asset.js';
import { DesignJob } from './DesignJob.js';
import { Design } from './Design.js';
import { DesignItem } from './DesignItem.js';
import { GeminiUsage } from './GeminiUsage.js';
import { RateCard } from './RateCard.js';
import { RateCardItem } from './RateCardItem.js';
import { CalcProject } from './CalcProject.js';
import { CalcRoom } from './CalcRoom.js';
import { CalcToolData } from './CalcToolData.js';
import { CalcBoqLine } from './CalcBoqLine.js';
import { Quotation } from './Quotation.js';
import { Setting, FeatureFlag } from './Setting.js';
import { AuditLog } from './AuditLog.js';
import { AdminSetting } from './AdminSetting.js';
import Professional from './Professional.js';
import Lead from './Lead.js';
import ProfessionalPortfolioItem from './ProfessionalPortfolioItem.js';
import ProfessionalCredential from './ProfessionalCredential.js';
import ProfessionalVerification from './ProfessionalVerification.js';
import LeadStatusHistory from './LeadStatusHistory.js';
import LeadNote from './LeadNote.js';
import DirectoryRankingConfig from './DirectoryRankingConfig.js';
import ProfessionalListingPlan from './ProfessionalListingPlan.js';
import ProfessionalPlanPurchase from './ProfessionalPlanPurchase.js';
import Product from './Product.js';
import FurnitureProduct from './FurnitureProduct.js';
import AffiliateClick from './AffiliateClick.js';
import { CreditLedger } from './CreditLedger.js';
import { CreditPackage } from './CreditPackage.js';
import { CreditPayment } from './CreditPayment.js';
import { SavedProfessional } from './SavedProfessional.js';

DesignJob.hasMany(Design, { foreignKey: 'job_id', sourceKey: 'id', as: 'designs' });
Design.belongsTo(DesignJob, { foreignKey: 'job_id', targetKey: 'id', as: 'job' });

Design.hasMany(DesignItem, { foreignKey: 'design_id', sourceKey: 'id', as: 'items' });
DesignItem.belongsTo(Design, { foreignKey: 'design_id', targetKey: 'id', as: 'design' });

Design.belongsTo(Asset, { foreignKey: 'image_asset_id', targetKey: 'id', as: 'image' });

DesignJob.hasMany(GeminiUsage, { foreignKey: 'job_id', sourceKey: 'id', as: 'usage' });

RateCard.hasMany(RateCardItem, { foreignKey: 'rate_card_id', sourceKey: 'id', as: 'items' });
RateCardItem.belongsTo(RateCard, { foreignKey: 'rate_card_id', targetKey: 'id', as: 'rateCard' });

CalcProject.hasMany(CalcRoom, { foreignKey: 'project_id', sourceKey: 'id', as: 'rooms' });
CalcRoom.belongsTo(CalcProject, { foreignKey: 'project_id', targetKey: 'id', as: 'project' });

CalcProject.hasMany(CalcToolData, { foreignKey: 'project_id', sourceKey: 'id', as: 'toolData' });
CalcProject.hasMany(CalcBoqLine, { foreignKey: 'project_id', sourceKey: 'id', as: 'boqLines' });
CalcProject.hasMany(Quotation, { foreignKey: 'project_id', sourceKey: 'id', as: 'quotations' });

Professional.hasMany(Lead, { foreignKey: 'professionalId', as: 'leads' });
Lead.belongsTo(Professional, { foreignKey: 'professionalId', as: 'professional' });

Professional.hasMany(ProfessionalPortfolioItem, { foreignKey: 'professionalId', as: 'portfolioItems' });
ProfessionalPortfolioItem.belongsTo(Professional, { foreignKey: 'professionalId', as: 'professional' });

Professional.hasMany(ProfessionalCredential, { foreignKey: 'professionalId', as: 'credentials' });
ProfessionalCredential.belongsTo(Professional, { foreignKey: 'professionalId', as: 'professional' });

Professional.hasOne(ProfessionalVerification, { foreignKey: 'professionalId', as: 'verification' });
ProfessionalVerification.belongsTo(Professional, { foreignKey: 'professionalId', as: 'professional' });

Lead.hasMany(LeadStatusHistory, { foreignKey: 'leadId', as: 'statusHistory' });
LeadStatusHistory.belongsTo(Lead, { foreignKey: 'leadId', as: 'lead' });

Lead.hasMany(LeadNote, { foreignKey: 'leadId', as: 'notes' });
LeadNote.belongsTo(Lead, { foreignKey: 'leadId', as: 'lead' });
Professional.hasMany(LeadNote, { foreignKey: 'professionalId', as: 'leadNotes' });
LeadNote.belongsTo(Professional, { foreignKey: 'professionalId', as: 'professional' });

Professional.hasMany(ProfessionalPlanPurchase, { foreignKey: 'professionalId', as: 'planPurchases' });
ProfessionalPlanPurchase.belongsTo(Professional, { foreignKey: 'professionalId', as: 'professional' });
ProfessionalPlanPurchase.belongsTo(ProfessionalListingPlan, { foreignKey: 'planId', as: 'plan' });

FurnitureProduct.hasMany(AffiliateClick, { foreignKey: 'furnitureProductId', as: 'clicks' });
AffiliateClick.belongsTo(FurnitureProduct, { foreignKey: 'furnitureProductId', as: 'product' });
AffiliateClick.belongsTo(DesignJob, { foreignKey: 'designJobId', targetKey: 'id', as: 'designJob' });

User.hasMany(CreditLedger, { foreignKey: 'user_id', as: 'creditLedger' });
User.hasMany(CreditPayment, { foreignKey: 'user_id', as: 'creditPayments' });
CreditPayment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
CreditPayment.belongsTo(CreditPackage, { foreignKey: 'package_id', as: 'package' });
User.hasMany(SavedProfessional, { foreignKey: 'user_id', as: 'savedProfessionals' });
SavedProfessional.belongsTo(Professional, { foreignKey: 'professional_id', as: 'professional' });
User.hasMany(Lead, { foreignKey: 'userId', as: 'enquiries' });
User.hasMany(DesignJob, { foreignKey: 'user_id', as: 'designJobs' });

export {
  User, Admin, AnonSession, OtpCode, Asset,
  DesignJob, Design, DesignItem, GeminiUsage,
  RateCard, RateCardItem,
  CalcProject, CalcRoom, CalcToolData, CalcBoqLine, Quotation,
  Setting, FeatureFlag, AuditLog,
  AdminSetting,
  Professional, Lead, ProfessionalPortfolioItem, ProfessionalCredential,
  ProfessionalVerification, LeadStatusHistory, LeadNote, DirectoryRankingConfig,
  ProfessionalListingPlan, ProfessionalPlanPurchase,
  Product, FurnitureProduct, AffiliateClick,
  CreditLedger, CreditPackage, CreditPayment, SavedProfessional,
};
