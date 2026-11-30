# User, Authentication, Credits & History Specification

## 1. Objective

Create a complete homeowner account experience around the AI Design Studio:

- Guests can upload an image and configure a design.
- A guest can see the uploaded image and selected preferences before authentication.
- Authentication is required immediately before AI generation.
- After login or registration, the user continues from the exact point where they stopped.
- Each generated image costs **1 credit**.
- One design generation returns **4 images**, therefore one generation costs **4 credits**.
- Every new user receives **8 free credits**, enough for two complete generations.
- Users can manage their profile, credits, generated designs, professional connections, and activity history.
- Admins can create and manage credit packages.
- Payments use a mocked Razorpay flow for now, with a clear path to real Razorpay later.

---

## 2. User states

### Guest

A guest can:

- Browse the landing page.
- Upload a room image.
- Use a bundled sample room.
- Select room type, style, colour preferences, and other design preferences.
- Preview the uploaded image and preferences.
- Start the generation process.

A guest cannot:

- Generate AI designs.
- Save designs permanently.
- Use credits.
- View account history.
- Connect with a professional as an authenticated user.

### Authenticated user

An authenticated user can:

- Generate designs using credits.
- View and download generated images.
- Save, rename, delete, and organise designs.
- View credit balance and transaction history.
- Purchase additional credit packages.
- Manage basic profile information.
- View professional enquiries and connection history.
- Continue an unfinished design job.

---

## 3. Guest design flow

### Step 1: Upload

The guest can:

- Upload an image from device.
- Drag and drop an image on web.
- Use a sample room.
- Replace or remove the selected image.

The uploaded image should be shown immediately in the UI.

### Step 2: Preferences

The guest selects:

- Room type.
- Preferred interior style.
- Colour direction.
- Budget range.
- Optional notes.

The current image and preferences should be stored as a temporary design draft.

### Step 3: Authentication gate

When the guest clicks **Generate Designs**:

1. Validate that an image and required preferences exist.
2. Check whether the user is authenticated.
3. If not authenticated, show the login/register screen.
4. Preserve the complete temporary design draft.
5. Do not lose the uploaded image or selected options.

Suggested message:

> Your room is ready. Log in to generate and save your four concepts.

The login screen must make it clear that the design will continue after authentication.

---

## 4. Login and registration

## 4.1 Login method

Use mobile number authentication:

1. User enters mobile number.
2. User requests OTP.
3. Show OTP input.
4. For now, OTP verification is dummy.
5. On successful dummy verification:
   - Existing user logs in.
   - New user continues to profile setup.

The dummy OTP must be clearly marked as development-only and must not be treated as secure production authentication.

Suggested development behavior:

- Accept a fixed OTP such as `123456`, or
- Display the generated dummy OTP in the development UI/logs.

Do not expose this behavior in production.

## 4.2 Existing user

If the mobile number already exists:

- Log the user in.
- Restore the temporary design draft.
- Return the user to the generation step.
- Show the available credit balance.
- Continue generation automatically only after explicit user confirmation.

Suggested confirmation:

> You’re signed in. Use 4 credits to generate four concepts?

## 4.3 New user

If the mobile number does not exist:

- Create a new user account after dummy OTP verification.
- Start basic profile setup.
- Preserve the uploaded image and preferences during setup.
- Return to the generation confirmation after setup.

### Required basic profile fields

- Full name.
- Mobile number.
- Email address, optional for the first release.
- City.
- User type:
  - Homeowner.
  - Interior designer.
  - Architect.
  - Contractor.
  - Other.

The user may skip optional fields and complete them later from Profile.

---

## 5. Resume-after-login behavior

The temporary design draft must survive:

- Login screen navigation.
- OTP screen navigation.
- Registration/profile setup.
- Validation errors.
- Page refresh where technically possible.

The draft should contain:

- Temporary draft ID.
- Uploaded image reference.
- Image metadata.
- Room type.
- Style.
- Colour preferences.
- Budget.
- Notes.
- Last completed step.
- Creation timestamp.

After authentication:

1. Restore the draft.
2. Show the uploaded image.
3. Show the selected preferences.
4. Show the credit cost.
5. Ask for final confirmation.
6. Deduct credits only when generation actually starts.

Credits must never be deducted simply because the user opened the login screen.

---

## 6. Credit system

### Rules

- 1 generated image = 1 credit.
- Each standard generation produces 4 images.
- 1 standard generation = 4 credits.
- New users receive 8 free credits.
- Free credits are granted once per user account.
- Failed generations must not permanently consume credits.
- A successful generation consumes credits.
- A partially failed generation should refund unused image credits or mark them for retry.

### Credit balance

Show the current balance in:

- Header/account menu.
- AI Design Studio before generation.
- Generation confirmation modal.
- Profile.
- Credit purchase page.

Example:

> Balance: 8 credits  
> This generation: 4 credits  
> Remaining after generation: 4 credits

### Insufficient credits

If the user has fewer than 4 credits:

- Do not start generation.
- Show the required and available amount.
- Offer the credit packages.
- Allow the user to return to the design without losing the draft.

Suggested message:

> You need 4 credits for this generation and currently have 2. Add credits to continue.

---

## 7. Credit ledger

Every credit change must create a ledger entry.

### Ledger fields

- Transaction ID.
- User ID.
- Type:
  - Free grant.
  - Package purchase.
  - Generation debit.
  - Generation refund.
  - Admin adjustment.
  - Promotional credit.
- Credits added.
- Credits consumed.
- Balance after transaction.
- Related design job ID, if applicable.
- Related payment ID, if applicable.
- Description.
- Created timestamp.

The balance should be calculated from the ledger or maintained transactionally with the ledger so that changes are auditable.

---

## 8. Credit packages

Admins can create and manage packages.

### Package fields

- Package ID.
- Name.
- Credit quantity.
- Price in INR.
- Original price, optional.
- Bonus credits, optional.
- Description.
- Display order.
- Active/inactive status.
- Recommended package flag.
- Start date and end date, optional.

### Example packages

| Package | Credits | Price |
|---|---:|---:|
| Starter | 8 | ₹99 |
| Popular | 24 | ₹249 |
| Studio | 60 | ₹499 |

These are example values only and must be configurable by admin.

### Package UI

Show:

- Credit count.
- Price.
- Price per credit.
- Bonus amount.
- Recommended badge.
- Purchase button.

Do not hard-code package pricing in the client.

---

## 9. Mock Razorpay payment flow

Use a Razorpay-shaped mock payment flow until real credentials are available.

### Purchase flow

1. User selects a package.
2. Create a pending payment order.
3. Show a mock Razorpay checkout modal.
4. Provide development outcomes:
   - Success.
   - Failure.
   - Cancelled.
5. On success:
   - Mark payment successful.
   - Add package credits to the ledger.
   - Update balance.
   - Show receipt/payment reference.
6. On failure or cancellation:
   - Do not add credits.
   - Keep the order as failed/cancelled.
   - Allow retry.

### Mock payment record

- Mock order ID.
- User ID.
- Package ID.
- Amount.
- Currency.
- Status.
- Mock payment ID.
- Failure reason, if applicable.
- Created timestamp.
- Completed timestamp.

### Production migration notes

The payment implementation should later support:

- Razorpay order creation on the server.
- Razorpay checkout on the client.
- Server-side signature verification.
- Webhook reconciliation.
- Idempotency protection.
- Refund handling.

Never trust a client-only success response for production credit allocation.

---

## 10. Design generation history

Users need a complete history of AI design activity.

### Design job fields

- Design job ID.
- User ID.
- Source image.
- Room type.
- Style.
- Preferences.
- Generation status:
  - Draft.
  - Awaiting authentication.
  - Awaiting credits.
  - Queued.
  - Processing.
  - Completed.
  - Partially completed.
  - Failed.
  - Cancelled.
- Requested image count.
- Completed image count.
- Credits reserved.
- Credits consumed.
- Error message, if applicable.
- Created timestamp.
- Completed timestamp.

### Generated image fields

- Image ID.
- Design job ID.
- Image URL/storage key.
- Thumbnail URL/storage key.
- Style label.
- Room label.
- Favourite status.
- Download status, optional.
- Created timestamp.

### History UI

Show:

- Recent designs first.
- Thumbnail.
- Room and style.
- Date.
- Status.
- Credits used.
- Actions:
  - Open.
  - Download.
  - Favourite.
  - Rename.
  - Delete.
  - Generate again.

Failed jobs should remain visible with a retry option and clear status.

---

## 11. Professional connection history

Users should have a separate activity history for professional discovery.

Track:

- Professional profile viewed.
- Enquiry sent.
- Enquiry status.
- Message or contact request.
- Saved professional.
- Project type.
- User notes.
- Created and updated timestamps.

### Enquiry statuses

- Draft.
- Sent.
- Viewed.
- Contacted.
- In discussion.
- Shortlisted.
- Closed.
- Cancelled.

### User history UI

The user should be able to see:

- Professionals they contacted.
- Date of enquiry.
- Enquiry status.
- Project context.
- Quick link back to the professional profile.

---

## 12. Profile management

### Profile screen

Allow users to:

- View and edit name.
- Edit city.
- Edit email.
- Edit user type.
- Add profile photo, optional.
- View mobile number.
- View credit balance.
- View account creation date.
- Log out.

The mobile number should be displayed but not casually editable. Changing it should require a separate OTP verification flow.

### Account sections

- Profile details.
- Credits and transactions.
- My designs.
- Professional connections.
- Saved professionals.
- Preferences.
- Privacy and account deletion.

---

## 13. Navigation and access rules

### Guest navigation

Guests can access:

- Landing page.
- AI Design Studio upload flow.
- Sample room flow.
- Public professional listings.
- Public professional profiles.
- Calculator landing page.

Guests should be prompted to log in when they attempt to:

- Generate designs.
- Save a design.
- Purchase credits.
- Send a professional enquiry.
- View private history.

### Authenticated navigation

Authenticated users can access:

- Profile.
- Credit balance.
- Credit purchase.
- Design history.
- Professional history.
- Saved items.

---

## 14. Error and edge cases

Handle these cases clearly:

- User closes the login modal.
- OTP is invalid.
- OTP expires.
- User changes mobile number.
- Upload fails.
- Image format is unsupported.
- Image is too large.
- Generation fails.
- Generation partially fails.
- User has insufficient credits.
- Payment succeeds but client loses connection.
- Payment is duplicated.
- User refreshes during profile setup.
- User logs out with an unfinished draft.

The design draft should not be discarded silently.

---

## 15. Security and production notes

The dummy OTP is only for local/demo use.

Before production:

- Use a real OTP provider.
- Rate-limit OTP requests.
- Hash or securely store authentication identifiers.
- Add session expiration and refresh handling.
- Validate all uploads server-side.
- Store private user images securely.
- Enforce server-side credit checks.
- Use database transactions for credit deduction.
- Verify Razorpay signatures server-side.
- Add authorization checks to every user-owned resource.
- Add account deletion and data export support.

---

## 16. Acceptance criteria

The implementation is complete when:

- A guest can upload an image and choose preferences.
- Clicking Generate while logged out opens the mobile login flow.
- The uploaded image and preferences survive login and registration.
- Existing users can log in with dummy OTP.
- New users can register with dummy OTP and complete basic setup.
- New users receive exactly 8 free credits once.
- A standard generation costs exactly 4 credits.
- A user with fewer than 4 credits cannot start generation.
- Generated designs appear in history.
- Credits and generation transactions are visible.
- Users can purchase mock credit packages.
- Successful mock payments add credits exactly once.
- Failed/cancelled payments add no credits.
- Users can view professional connection history.
- Users can manage basic profile information.
- Admins can create, edit, activate, deactivate, and reorder credit packages.
- All user-owned data is isolated by authenticated user.
