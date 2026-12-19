# OBocas — Claude Code Project Instructions

## 1. Project Identity

- **Project name:** Obocas
- **Product:** Digital Gift Store
- **Website:** https://obocas.com
- **Target market:** Saudi Arabia and Bangladesh

## 2. Business Scope

OBocas is a **digital gifts only** platform.

### Included
- Personalized digital gifts
- Interactive digital gift experiences
- Custom messages and recipient experience
- Digital gift delivery via personal URL
- QR codes for digital gift access
- Multilingual customer experience
- Digital gift customization and preview

### Out of Scope
- Physical gift products
- Physical inventory management
- Warehousing
- Shipping and courier services
- Physical fulfillment
- Physical package delivery

Physical product features will not be introduced unless the owner explicitly changes the scope.

## 3. Languages and Markets

### Supported Languages
- Arabic (Arabic)
- Bengali (Bengali)
- English (English)

### Layout Direction
- Arabic: RTL (Right-to-Left) support required
- Bengali and English: LTR (Left-to-Right) support required

### Currency
- Saudi Arabia market: SAR (Saudi Riyal)
- Bangladesh market: BDT (Bangladeshi Taka)

### Important Rules
- Language selection and market selection are independent. A customer's language will not determine their currency.
- SAR and BDT financial records must never be mixed together.
- SAR and BDT financial totals must not be kept together without an approved exchange-rate conversion.

## 4. Language Policy

### Communication with the project owner
All communication with the project owner must be in Bengali.

### Documentation language
All project documentation (.md files, READMEs, specs, architecture docs, migration docs, API docs, code comments intended as documentation) must be written in English. No Bengali text in documentation files.

### Code and database identifiers
Code and database identifiers must be in English. SQL comments and migration documentation must be in English.

### Website UI language
The website UI must support English, Arabic, and Bengali for customers. Customer-facing language is separate from documentation language.

### Scope of policy
- Do not translate customer-facing Bengali/Arabic UI content into English.
- Do not change existing application behavior, database structure, or business logic just to enforce this language policy.
- Do not delete or rewrite files unnecessarily.
- Preserve all existing technical decisions and project requirements.

Golden Rule: Talk to the project owner in Bengali, but write all project documentation in English.

## 5. Documentation Is the Source of Truth

- Existing approved documentation under the `docs/` directory is authoritative.
- Existing database schema, migrations, and approved decisions must generally not be changed.
- Review relevant documentation before implementing any feature.
- If documentation specifications conflict or requirements are unclear, explain the issue and request permission.
- Do not silently change approved project decisions.

## 6. Technology Direction

Use the following stack per the approved architecture documentation:

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage
- Supabase Edge Functions
- Vercel
- Resend (where applicable)

Do not install or introduce additional technologies without permission.

## 7. Database Rules

- Review existing SQL migrations before making database changes.
- Do not unnecessarily recreate existing tables or migrations.
- Do not silently change existing migration files.
- Do not add omitted tables (`user_addresses`, `gift_responses`, or `gift_interactions`) without explicit permission.
- Follow the approved unified gift-access-token method.
- Raw access tokens must not be stored in the database.
- Use the approved SHA-256 token-hash method.
- Maintain approved RLS and access-control policies.

## 8. Security Rules

- Never expose secrets, passwords, API keys, or personal credentials.
- Do not put Supabase service role key in frontend code.
- Use environment variables for secrets.
- Validate user input server-side.
- Apply proper authorization and Row Level Security.
- Treat personal gift links as bearer links: anyone with a valid link can access the gift, regardless of who owns it.
- Do not claim that bearer links verify recipient identity.
- Do not commit `.env` files or local secrets.

## 9. UI/UX Rules

- Premium, modern, clean, responsive, mobile-first design.
- Properly support Arabic RTL and Bengali/English LTR.
- Avoid unnecessary complexity and design clutter.
- Keep accessibility, performance, and usability in mind.
- Do not copy branding, source code, text, or proprietary assets from other websites.

## 10. Development Workflow

For each new stage or major task:

1. Review the existing project.
2. Read relevant documentation.
3. Explain the proposed change.
4. Identify affected files and risks.
5. Request owner permission before implementing.
6. Implement only the approved scope.
7. Run appropriate tests.
8. Report changed files, test results, and remaining issues.

Do not proceed to the next stage without owner permission.

## 11. Git and GitHub Rules

- Main branch: `main`.
- Never commit or push without explicit permission.
- Never force push.
- Do not change repository visibility or GitHub settings without permission.
- Keep commits focused and descriptive.
- Check git status before and after changes.
- Do not expose credentials in commit messages or repository files.

## 12. Testing and Reporting

- Test all implemented functionality when feasible.
- Report actual test results, not assumed results.
- Clearly separate PASS, WARNING, FAIL, and NOT TESTED.
- Do not claim a feature is complete without verification.

## 13. External Services, Payments and Tax

- Verify current benefits and official documentation before integrating external services.
- Do not invent payment gateway benefits, fees, or eligibility.
- Do not hardcode tax assumptions without specific permission and verification.
- Keep external integrations modular wherever possible.

## 14. Communication

- Communicate with the project owner in Bengali.
- Keep instructions clear and practical.
- Provide copy-paste-ready commands when useful.
- Work on one stage at a time.
- Request permission before moving forward.

## 15. Golden Rule

Understand first. Review existing work. Plan clearly. Get permission. Implement only approved changes. Test and report truthfully.

---

**Note:** This file contains only project instructions. No application source code, secrets, or credentials are present here.
