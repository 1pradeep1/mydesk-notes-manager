import { NotebookPen } from 'lucide-react'

export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="grid min-h-full lg:grid-cols-2">
      <div className="flex flex-col bg-white px-8 py-8 sm:px-16">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <NotebookPen size={18} />
          </span>
          <span className="font-semibold">MyDesk</span>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-center text-sm text-slate-500">{footer}</p>
        </div>

        <p className="text-xs text-slate-400">© 2026 MyDesk. A personal workspace for your notes.</p>
      </div>

      <div className="hidden flex-col justify-center bg-slate-50 px-16 lg:flex">
        <h2 className="max-w-md text-3xl font-semibold leading-tight">
          A quiet place for your notes and your account.
        </h2>
        <p className="mt-3 max-w-md text-sm text-slate-500">
          Capture ideas, keep track of tasks and manage your profile — all from one simple workspace.
        </p>
        <div className="mt-8 max-w-sm space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm font-medium">Q4 product roadmap review</p>
            <p className="mt-1 text-sm text-slate-500">
              Prioritize the onboarding revamp and usage-based billing. Confirm owners before Monday’s planning sync.
            </p>
          </div>
          <div className="ml-8 rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm font-medium">Interview prep — Frontend role</p>
            <p className="mt-1 text-sm text-slate-500">
              Revise React reconciliation, useEffect cleanup and controlled vs. uncontrolled inputs.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
