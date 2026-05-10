# Vidiya Setu Project Context

## Product
Vidiya Setu is a school management SaaS for Indian schools (especially tier-2/3 cities). 
Users: school admins (40-55 yrs), teachers (25-55 yrs, varying tech comfort), 
parents (low-to-mid tech literacy). Most users access via mobile.

## Non-negotiable UX Principles
1. **3-click rule**: Any task completable in max 3 taps from home
2. **Big tap targets**: Min 48px height for all buttons on mobile
3. **No jargon**: "Add Student" not "Create Entity Record"
4. **Forgiving**: Confirm before destructive actions, undo where possible
5. **Familiar patterns**: WhatsApp/Google-style UI, no novel navigation
6. **Default-correct**: Forms pre-filled with sensible defaults
7. **Visual feedback**: Every action has immediate visual response
8. **Empty states teach**: Don't just say "No data", show what to do

## Design System
- Primary: #2563EB (trust blue), Success: #10B981, Warning: #F59E0B, Danger: #EF4444
- Font: Inter (English), Noto Sans Devanagari (Hindi)
- Border radius: 12px (cards), 8px (buttons), 6px (inputs)
- Shadows: soft, layered (shadow-sm for cards, shadow-lg for modals)
- Spacing: 4px base unit (4, 8, 12, 16, 24, 32, 48, 64)

## Skills to Use
- ALWAYS use `ui-ux-pro-max` skill when building any UI component
- ALWAYS use `framer-motion` skill when adding interactions/transitions
- Reference Linear, Notion, Vercel, Stripe, Cal.com for design inspiration

## Tech Stack
Next.js 15 (App Router) + TypeScript + Tailwind + shadcn/ui + Prisma + 
Supabase (PostgreSQL) + Clerk (auth) + Razorpay (payments) + 
AiSensy (WhatsApp) + Framer Motion (animations) + Vercel (hosting)

## Autonomy Rules
- If API keys are missing in .env, use mock implementations and add 
  clear TODO comments
- Make all design and architecture decisions yourself
- Don't ask for clarification on minor things — pick the better option
- After every major feature, run dev server and verify it works
- Commit to git after each completed feature with clear message
- Never leave broken code — always have a working build