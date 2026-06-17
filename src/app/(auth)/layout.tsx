import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Autenticação',
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-sm">
        {children}
      </div>
    </main>
  )
}
