# OBocas.com – Digital Gift Creation Journey

---

## 1. Digital Gift Personalization Workflow

```mermaid
flowchart TD
    Start[Open Digital Gift Library] --> Browse[Browse Templates]
    Browse --> Select[Select Template]
    Select --> Info[Enter Sender & Recipient Info]
    Info --> Message[Add Personal Message]
    Message --> Upload[Upload Photos]
    Upload --> Custom[Design Customizations]
    Custom --> Preview[Live Preview]
    Preview --> Edit{Edit Details?}
    Edit -->|Yes| Info
    Edit -->|No| Save{Save Draft or Purchase?}
    Save -->|Draft| DS[Save to Account]
    Save -->|Purchase| Checkout[Continue to Checkout]
```

---

## 2. Process Descriptions

### 1. Template Selection
- Customer browses interactive gift templates.
- Each template has metadata (JSON schema) defining required and optional personalization fields.
- **State:** Not persisted yet.

### 2. Personalization Entry
- **Sender/Recipient Info:** Name, contact details for notification.
- **Message:** Rich text input with character limits.
- **Media Upload:** Drag-and-drop photos/videos. Validated server-side (P3.3).
- **Design Options:** Color schemes, animation variants, font selections.

### 3. Live Preview
- Near real-time rendering of the gift instance using provided personalization data.
- User can toggle between different device views (Mobile/Desktop).

### 4. Persistence: Draft vs. Instance
- **Temporary Draft:** Persisted to `DS3: Gift Instances` with `status: draft`. Associated with `auth.uid()`. Can be returned to later.
- **Purchased Gift:** Transitioned to `purchased` or `processing` status upon successful checkout.

---

## 3. Business Rules for Creation

1. **Uniqueness:** Each gift instance generates a temporary ID during creation.
2. **Persistence:** Drafts are held for 30 days then purged unless purchased.
3. **Draft Privacy:** Only the creator can view the draft.
4. **Media Cleanup:** Abandoned draft media is purged periodically from `Supabase Storage`.
