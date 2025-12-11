'use client'

import { signOut, useSession } from 'next-auth/react'
import Link from 'next/link'

export function Navbar() {
  const { data: session } = useSession()

  if (!session) return null

  const user = session.user as any

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link href="/challenges" className="flex items-center">
              <span className="text-xl font-bold text-gray-900">SudoCTF</span>
            </Link>
            
            <div className="ml-10 flex items-center space-x-4">
              <Link
                href="/challenges"
                className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                Challenges
              </Link>
              
              {(user.role === 'admin' || user.role === 'creator') && (
                <Link
                  href="/admin/new"
                  className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Add Challenge
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-sm">
              <span className="text-gray-700">{user.name}</span>
              <span className="ml-2 px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                {user.role}
              </span>
            </div>
            
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
