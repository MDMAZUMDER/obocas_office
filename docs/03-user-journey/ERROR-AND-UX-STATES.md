# OBocas.com – Error and UX States

---

## 1. Core UX States per Feature

For every customer-facing interaction, 9 distinct states are handled:

1. **Initial State:** Clean form/interface.
2. **Loading State:** Skeletons or spinners preventing double submission.
3. **Success State:** Clear feedback, receipt, or transition to next step.
4. **Empty State:** Helpful onboarding or fallback recommendations.
5. **Validation Error State:** Inline errors, highlighted inputs, clear field-level guidance.
6. **Network Error State:** Toast or banner with a clear retry action.
7. **Payment Failure State:** Informative failure screen with the option to retry or switch payment methods without losing cart or personalization.
8. **Unauthorized State:** Redirect to login or contextual modal, preserving the user's intended action post-auth.
9. **Retry State:** Exponential backoff indication for automated retries.

---

## 2. Mobile & Low-Bandwidth Optimizations

- Media uploads feature client-side compression prior to upload.
- Optimistic UI updates for draft saving with background synchronization.
- Service workers for caching static assets and templates.
