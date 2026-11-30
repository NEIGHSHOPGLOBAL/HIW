# Professional Segment Execution Flow

## 1. Objective

Build the complete professional-side experience for interior designers, architects, contractors, and turnkey home businesses.

The professional segment should allow a business to:

- Discover the platform.
- Create a professional listing.
- Log in securely.
- Manage business information.
- Build a portfolio.
- Submit verification evidence.
- Receive and manage homeowner enquiries.
- Update lead status.
- Upgrade or manage a listing plan.
- Track profile visibility and business activity.

The homeowner experience should allow users to discover professionals, view trustworthy profiles, and send an enquiry without friction.

---

## 2. Professional types

Supported professional categories:

- Interior designer.
- Architect.
- Contractor.
- Modular kitchen specialist.
- Full-home turnkey provider.
- Civil/interior execution company.
- Furniture and decor professional.
- Lighting or automation specialist.

Each professional can select one primary specialization and multiple secondary specializations.

---

## 3. Professional lifecycle

```text
Visitor
  ↓
Professional directory
  ↓
Professional profile
  ↓
Apply / list business
  ↓
Account created
  ↓
Profile published
  ↓
Add portfolio and verification evidence
  ↓
Receive homeowner enquiries
  ↓
Manage leads and conversations
  ↓
Upgrade listing plan
  ↓
Retain, grow, and measure profile performance
```

---

## 4. Public professional directory

### Directory goals

The directory should help homeowners find the right professional by:

- City.
- State.
- Specialization.
- Project type.
- Years of experience.
- Service area.
- Verification status.
- Listing plan or featured status.

### Directory card

Each card should show:

- Business or professional name.
- Primary category.
- City and service area.
- Short description.
- Years of experience.
- Verification badge or status.
- Portfolio image.
- Number of portfolio projects.
- Call to action:
  - View profile.
  - Send enquiry.

### Search and filters

Required filters:

- Search by name or business.
- City.
- Specialization.
- Residential/commercial.
- Budget range, if available.
- Verified only.

Filter state should be preserved while the user opens a profile and returns to the directory.

---

## 5. Public professional profile

### Profile header

Show:

- Business name.
- Professional name.
- Profile image or business logo.
- Category.
- City and service area.
- Years of experience.
- Verification status.
- Short summary.
- Primary enquiry CTA.

### Profile sections

1. About the business.
2. Areas of specialization.
3. Portfolio.
4. Services.
5. Project types.
6. Cities served.
7. Experience and credentials.
8. Contact/enquiry form.
9. Verification information.
10. Similar professionals.

### Trust rules

Do not show a “verified” badge unless the verification status is explicitly approved.

Use separate labels for:

- Listed.
- Verification submitted.
- Verification in review.
- Verified.
- Verification rejected.

AI-assisted checks must not be presented as legal, identity, licensing, or business guarantees.

---

## 6. Professional application flow

### Entry points

Professionals can start from:

- “List your business”.
- “Join as a professional”.
- Footer professional CTA.
- Professional login screen.
- Directory empty state.

### Application steps

#### Step 1: Account

Required:

- Full name.
- Email.
- Password.

Optional:

- Phone number.

#### Step 2: Business

Required:

- Business/studio name.
- Primary specialization.
- City.

Optional:

- State.
- Website.
- LinkedIn URL.
- Years of experience.

#### Step 3: About

Optional:

- Short bio.
- Business description.
- Service area.
- Typical project budget.
- Residential/commercial focus.

#### Step 4: Submit

Before submission:

- Validate required fields.
- Validate email format.
- Validate password length.
- Validate URL fields.
- Confirm terms and listing consent.

After submission:

- Create the professional account.
- Create the professional profile.
- Publish a basic listing.
- Create a professional session.
- Show next steps for portfolio and verification.

Suggested success message:

> Your listing is live. Complete your portfolio and verification to help homeowners choose you with confidence.

---

## 7. Professional login

The professional login should support:

- Email and password.
- Clear validation errors.
- Session persistence.
- Logout.
- Redirect to dashboard after success.
- Redirect back to the original protected page when applicable.

Protected routes:

- Professional dashboard.
- Profile editing.
- Portfolio management.
- Verification.
- Leads.
- Listing plan checkout.

If a user is not authenticated, redirect to Professional Login and preserve the intended destination.

---

## 8. Professional dashboard

### Dashboard summary

Show:

- Welcome message.
- Profile completion percentage.
- Total leads.
- New leads.
- Active conversations.
- Verification status.
- Current listing plan.
- Profile views, when analytics are available.

### Dashboard navigation

Recommended sections:

- Overview.
- Profile.
- Portfolio.
- Leads.
- Verification.
- Listing plan.
- Settings.
- Log out.

---

## 9. Profile management

Professionals should be able to edit:

- Full name.
- Business/studio name.
- Primary specialization.
- Secondary specializations.
- City.
- State.
- Phone.
- Email.
- Website.
- LinkedIn URL.
- Years of experience.
- Short bio.
- Business description.
- Service area.
- Project types.
- Budget range.
- Profile image/logo.

### Profile completion

Calculate completion from:

- Basic identity.
- Business information.
- Description.
- Contact information.
- At least one portfolio item.
- Service area.
- Verification submission.

Show actionable completion prompts rather than only a percentage.

---

## 10. Portfolio management

### Portfolio item fields

- Project title.
- Project type.
- Room or property type.
- Location, optional.
- Completion year, optional.
- Description.
- Cover image.
- Additional images.
- Budget range, optional.
- Services delivered.

### Portfolio actions

Professionals can:

- Add a project.
- Upload or attach images.
- Edit project information.
- Reorder projects.
- Set a featured project.
- Hide a project.
- Delete a project.

### Minimum listing quality

Recommend:

- At least 3 portfolio items.
- At least 1 cover image.
- A complete business description.
- A clear specialization.

Do not prevent a basic listing from going live solely because the portfolio is incomplete, unless admin rules require it.

---

## 11. Verification flow

### Purpose

Verification increases trust but must be transparent and accurately labelled.

### Verification inputs

Depending on professional type:

- Government/business identity document.
- Business registration information.
- Website or social profile.
- Address proof.
- Portfolio evidence.
- Professional credentials.
- GST or business details, where applicable.

### Verification statuses

- Not submitted.
- Submitted.
- In review.
- AI check complete.
- Admin review required.
- Approved.
- Rejected.
- Resubmission requested.

### Verification experience

The dashboard should show:

- Current status.
- Submitted date.
- Missing information.
- Admin feedback.
- Resubmission action.
- Disclaimer that verification is not a guarantee of service quality or legal standing.

### AI-assisted verification

AI may:

- Summarize submitted evidence.
- Detect missing information.
- Flag inconsistencies.
- Produce an internal plausibility score.

AI must not independently mark a professional as legally verified without admin review.

---

## 12. Lead and enquiry flow

### Homeowner enquiry

The enquiry form should capture:

- Homeowner name.
- Email.
- Phone, optional.
- City.
- Project type.
- Room or property type.
- Estimated budget, optional.
- Timeline, optional.
- Message.
- Consent to be contacted.

### Enquiry creation

On submission:

1. Validate required information.
2. Create a lead for the professional.
3. Associate the lead with the professional profile.
4. Send confirmation to the homeowner.
5. Notify the professional.
6. Show a success state to the homeowner.

Suggested success message:

> Your enquiry has been sent. The professional can now review your project details and respond.

### Lead statuses

- New.
- Contacted.
- In discussion.
- Shortlisted.
- Won.
- Closed.
- Archived.

The current application already supports:

- New.
- Contacted.
- In discussion.
- Closed.
- Archived.

Future statuses should be introduced without breaking existing values.

### Professional lead actions

Professionals can:

- View lead details.
- Update status.
- Add private notes.
- Record follow-up date.
- Mark as archived.
- Contact the homeowner using available contact details.

All status changes should be timestamped.

---

## 13. Lead notifications

Notify the professional when:

- A new enquiry arrives.
- A homeowner adds information.
- A follow-up is due.
- A listing plan is about to expire.
- Verification status changes.

Initial release can use in-app notifications and email-ready event records.

---

## 14. Listing plans

Listing plans control professional visibility and available features.

### Example plan capabilities

#### Free

- Basic profile.
- Limited portfolio items.
- Standard directory placement.
- Lead access.

#### Growth

- More portfolio items.
- Featured portfolio placement.
- Higher directory visibility.
- Basic profile analytics.

#### Premium

- Priority placement.
- Larger portfolio.
- Featured badge, if approved.
- Advanced analytics.
- Promotional opportunities.

Plan names, prices, limits, and features must be admin-configurable.

### Plan fields

- Plan key.
- Display name.
- Price in INR.
- Billing period.
- Portfolio limit.
- Feature list.
- Directory ranking weight.
- Active status.
- Display order.

### Plan checkout

The current test-mode checkout may use the existing mocked gateway flow.

Required behavior:

- Show selected plan.
- Show price and billing period.
- Create a pending checkout.
- Support success, failure, and cancellation.
- Update the professional plan only after success.
- Show a receipt/reference.
- Prevent duplicate upgrades.

Production migration should use server-side Razorpay order creation and signature verification.

---

## 15. Professional activity history

Track:

- Profile created.
- Profile updated.
- Portfolio item added/edited/deleted.
- Verification submitted.
- Verification status changed.
- Lead received.
- Lead status changed.
- Plan purchased/upgraded/downgraded.
- Login/logout.

The professional should see a useful activity feed without exposing sensitive internal admin notes.

---

## 16. Admin operations

Admins should be able to:

- View all professional applications.
- Search and filter professionals.
- Edit or deactivate a listing.
- Review verification submissions.
- Approve/reject verification.
- Request resubmission.
- Manage listing plans.
- Set plan visibility and ranking rules.
- View leads and lead status.
- Resolve abuse or duplicate listings.
- Review payment references.
- Suspend or reinstate a professional.

### Admin actions must be audited

Store:

- Admin ID.
- Action.
- Entity type.
- Entity ID.
- Previous value.
- New value.
- Reason.
- Timestamp.

---

## 17. Data model outline

### Professional

- `id`
- `userId`
- `name`
- `companyName`
- `email`
- `phone`
- `specialization`
- `secondarySpecializations`
- `city`
- `state`
- `website`
- `linkedinUrl`
- `yearsExperience`
- `bio`
- `businessDescription`
- `serviceAreas`
- `profileImageUrl`
- `status`
- `verificationStatus`
- `planTier`
- `createdAt`
- `updatedAt`

### Portfolio item

- `id`
- `professionalId`
- `title`
- `description`
- `projectType`
- `location`
- `completionYear`
- `coverImageUrl`
- `imageUrls`
- `services`
- `isFeatured`
- `sortOrder`
- `status`
- `createdAt`
- `updatedAt`

### Lead

- `id`
- `professionalId`
- `homeownerUserId`, optional for guest enquiries
- `name`
- `email`
- `phone`
- `city`
- `projectType`
- `budget`
- `timeline`
- `message`
- `status`
- `professionalNotes`
- `followUpAt`
- `createdAt`
- `updatedAt`

### Verification

- `id`
- `professionalId`
- `status`
- `submittedEvidence`
- `aiSummary`
- `aiScore`
- `flags`
- `adminNotes`
- `reviewedBy`
- `reviewedAt`
- `createdAt`
- `updatedAt`

### Listing plan

- `id`
- `key`
- `name`
- `priceInr`
- `billingPeriod`
- `features`
- `limits`
- `active`
- `sortOrder`

---

## 18. API capability outline

### Public

- `GET /api/professionals`
- `GET /api/professionals/:id`
- `POST /api/professionals/:id/enquiries`
- `GET /api/listing-plans`

### Professional auth

- `POST /api/professionals/apply`
- `POST /api/professionals/login`
- `POST /api/professionals/logout`
- `GET /api/professionals/me`

### Professional profile

- `PATCH /api/professionals/me`
- `GET /api/professionals/me/portfolio`
- `POST /api/professionals/me/portfolio`
- `PATCH /api/professionals/me/portfolio/:id`
- `DELETE /api/professionals/me/portfolio/:id`

### Verification

- `GET /api/professionals/me/verification`
- `POST /api/professionals/me/verification`
- `POST /api/professionals/me/verification/resubmit`

### Leads

- `GET /api/professionals/me/leads`
- `PATCH /api/professionals/me/leads/:id`
- `POST /api/professionals/me/leads/:id/notes`

### Plans and payments

- `GET /api/professionals/me/plan`
- `POST /api/professionals/me/plan/checkout`
- `POST /api/professionals/me/plan/checkout/confirm`

All professional-owned endpoints must verify the authenticated professional identity server-side.

---

## 19. UX and responsive requirements

### Desktop

- Directory uses multi-column cards.
- Profile uses a strong header and image-led portfolio.
- Dashboard uses summary cards and grouped panels.
- Leads use readable rows with status controls.

### Mobile

- Directory cards become single-column.
- Profile actions remain sticky or easily reachable.
- Dashboard panels stack vertically.
- Lead status controls wrap cleanly.
- Portfolio images remain prominent.
- Application form uses one column.

Avoid horizontal overflow on all professional screens.

---

## 20. Empty, loading, and error states

Required states:

- No professionals found.
- No portfolio items.
- No leads yet.
- No verification submitted.
- Verification pending.
- No active plan.
- Loading directory.
- Loading dashboard.
- Failed profile request.
- Failed portfolio upload.
- Failed lead update.
- Failed plan checkout.

Every error should provide:

- Human-readable explanation.
- Retry action where appropriate.
- No loss of entered form data.

---

## 21. Acceptance criteria

The professional segment is complete when:

- A professional can submit an application.
- Required fields are validated.
- A professional can log in and reach the dashboard.
- A public profile is visible in the directory.
- A professional can edit profile information.
- A professional can add, edit, reorder, and delete portfolio items.
- Homeowners can view profiles and send enquiries.
- Enquiries appear in the professional dashboard.
- Professionals can update lead statuses.
- Verification status and feedback are visible.
- Professionals can submit verification evidence.
- Listing plans are visible and configurable by admin.
- Test-mode plan checkout works for success, failure, and cancellation.
- Plan upgrades update the professional profile only after successful payment.
- Admin actions are auditable.
- Professional data is isolated between accounts.
- Mobile and desktop layouts do not overflow.
