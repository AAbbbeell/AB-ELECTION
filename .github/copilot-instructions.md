# AB ELECTION - AI Coding Agent Instructions

## Project Overview

**AB ELECTION** is a student voting platform built with React + TypeScript + Vite, featuring admin dashboards for managing candidates and voters, and voter dashboards for casting votes. The system uses Supabase for backend data management.

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite + SWC
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: React hooks + React Query (TanStack Query)
- **Backend/Database**: Supabase (PostgreSQL)
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod validation
- **Notifications**: Sonner toast + shadcn/ui toast

## Architecture

### Page Structure
- **`/`** - Entry point (Index.tsx): Login/role selection
- **`/admin-dashboard`** - Admin panel: manage candidates, voters, view results
- **`/voter-dashboard`** - Student interface: view candidates, cast vote
- **`*`** - 404 page (NotFound.tsx)

### Component Organization
```
components/
├── CandidateManagement/    # Admin: approve/reject candidates
├── VoterManagement/        # Admin: search & toggle voter eligibility
├── VotingInterface/        # Voter: cast votes per position
├── ResultsView/            # Admin: vote tallies & statistics
├── candidate/              # Candidate-specific sub-components
├── voter/                  # Voter-specific sub-components
├── vote/                   # Vote dialog components
└── ui/                     # shadcn/ui components (auto-generated)
```

## Database Layer

### Core Tables (Supabase)
- **students**: Voter registry (matric_number, is_eligible, etc.)
- **candidates**: Election candidates (student_id, position, status, manifesto)
- **votes**: Cast votes (student_id, candidate_id, position)

### Type Generation
- Supabase types auto-generated in [src/integrations/supabase/types.ts](src/integrations/supabase/types.ts)
- Frontend types in [src/types/candidate.ts](src/types/candidate.ts) (Candidate interface)
- **Key Pattern**: Database snake_case → TypeScript camelCase mapping (e.g., `student_id` → `studentId`)

### Supabase Client Usage
```typescript
import { supabase } from "@/integrations/supabase/client";
// Example: supabase.from('candidates').select('*').eq('status', 'approved')
```

## Critical Patterns

### Real-Time Subscriptions
Components like [CandidateManagement.tsx](src/components/CandidateManagement.tsx) use Supabase real-time channels to automatically refresh when data changes:
```typescript
const channel = supabase.channel('candidates-changes')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'candidates' }, 
    () => loadCandidates())
  .subscribe();
// Remember: unsubscribe in cleanup
return () => supabase.removeChannel(channel);
```

### Admin Authentication
- Stored via `localStorage`: `userRole='admin'`, `adminEmail`
- **Protected routes** verify role in useEffect before rendering
- No session management; authentication is basic role-based

### Data Transformation
- **Database to Frontend**: Transform snake_case DB records to camelCase TypeScript objects
- Example from [CandidateManagement.tsx](src/components/CandidateManagement.tsx#L48-L56):
  ```typescript
  const transformedCandidates = data.map(record => ({
    id: record.id,
    studentId: record.student_id,  // DB → TS conversion
    status: record.status as 'approved' | 'pending' | 'rejected'
  }));
  ```

### Search Implementation
[VoterManagement.tsx](src/components/VoterManagement.tsx) uses debounced search:
```typescript
useEffect(() => {
  const timeoutId = setTimeout(() => searchStudents(searchTerm), 300);
  return () => clearTimeout(timeoutId);
}, [searchTerm]);
```

### Error Handling & Notifications
- Use `useToast()` hook for user feedback (from `@/hooks/use-toast`)
- Always catch Supabase errors: `if (error) throw error; toast({ variant: "destructive" })`

## Build & Development

### Commands
```bash
npm install        # Install dependencies
npm run dev        # Start dev server (http://localhost:8080)
npm run build      # Production build
npm run lint       # ESLint check
npm run preview    # Preview production build locally
```

### Path Alias
- `@/` maps to `src/` (configured in tsconfig.json)
- Use `@/components`, `@/integrations`, `@/types` consistently

### TypeScript Config
- `noImplicitAny: false`, `strictNullChecks: false` - lenient for rapid development
- Vite + SWC for fast builds

## UI Component Conventions

### shadcn/ui Usage
- Pre-built components in [src/components/ui/](src/components/ui/) (from Radix UI + Tailwind)
- Import pattern: `import { Button } from '@/components/ui/button'`
- Use with forms: `react-hook-form` + `@hookform/resolvers` for validation
- Icons from `lucide-react`

### Card Layout Pattern
Standard admin UI wraps content in Cards:
```typescript
<Card>
  <CardHeader><CardTitle>...</CardTitle></CardHeader>
  <CardContent>...</CardContent>
</Card>
```

### Tabs for Navigation
[AdminDashboard.tsx](src/pages/AdminDashboard.tsx) uses Tabs to switch between sections (voters, candidates, results)

## Data Flow Example: Adding a Candidate

1. **UI Trigger**: [AddCandidateDialog.tsx](src/components/candidate/AddCandidateDialog.tsx) form submission
2. **Validation**: React Hook Form + Zod
3. **Database Insert**: `supabase.from('candidates').insert({ name, position, status: 'pending', ... })`
4. **Real-Time Update**: Subscription in [CandidateManagement.tsx](src/components/CandidateManagement.tsx) refetches data
5. **UI Refresh**: State updates, component re-renders

## Common Pitfalls to Avoid

- **Missing cleanup**: Always unsubscribe from Supabase channels in useEffect return
- **Type mismatches**: Remember DB uses snake_case; map to camelCase in TS types
- **Authentication**: Check `localStorage` for `userRole` in protected routes
- **Async operations**: Wrap Supabase calls in try-catch; handle null data gracefully
- **Debouncing**: Search inputs should debounce to avoid excessive queries (see VoterManagement)

## Quick Navigation

- **Admin features**: [src/pages/AdminDashboard.tsx](src/pages/AdminDashboard.tsx)
- **Voter interface**: [src/pages/VoterDashboard.tsx](src/pages/VoterDashboard.tsx)
- **Database integration**: [src/integrations/supabase/](src/integrations/supabase/)
- **Type definitions**: [src/types/](src/types/)
- **Hooks**: [src/hooks/](src/hooks/) (custom toast, mobile detection)
