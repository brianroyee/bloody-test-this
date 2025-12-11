'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

type ChallengeDetailsProps = {
  challenge: any
  currentUser: any
}

export function ChallengeDetails({ challenge, currentUser }: ChallengeDetailsProps) {
  const router = useRouter()
  const [feedbackNotes, setFeedbackNotes] = useState('')
  const [feedbackLogs, setFeedbackLogs] = useState('')
  const [feedbackResult, setFeedbackResult] = useState('pass')
  const [submitting, setSubmitting] = useState(false)

  const canEdit = currentUser.role === 'admin' || 
    (currentUser.role === 'creator' && challenge.createdBy === currentUser.id)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Draft': return 'bg-gray-100 text-gray-800'
      case 'Testing': return 'bg-yellow-100 text-yellow-800'
      case 'Approved': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600'
      case 'Medium': return 'text-yellow-600'
      case 'Hard': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: challenge.id,
          notes: feedbackNotes,
          logs: feedbackLogs || null,
          result: feedbackResult
        })
      })

      if (response.ok) {
        setFeedbackNotes('')
        setFeedbackLogs('')
        setFeedbackResult('pass')
        router.refresh()
      } else {
        alert('Failed to submit feedback')
      }
    } catch (error) {
      alert('An error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <Link href="/challenges" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
          ← Back to Challenges
        </Link>
      </div>

      {/* Challenge Info Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-3xl font-bold text-gray-900">{challenge.title}</h1>
          <span className={`px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(challenge.status)}`}>
            {challenge.status}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 pb-6 border-b border-gray-200">
          <div>
            <p className="text-sm text-gray-600">Category</p>
            <p className="font-semibold text-gray-900">{challenge.category}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Difficulty</p>
            <p className={`font-semibold ${getDifficultyColor(challenge.difficulty)}`}>
              {challenge.difficulty}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Version</p>
            <p className="font-semibold text-gray-900">{challenge.version}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Creator</p>
            <p className="font-semibold text-gray-900">{challenge.creator.name}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{challenge.description}</p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Expected Flag Format</h2>
            <code className="block bg-gray-50 px-4 py-2 rounded border border-gray-200 text-sm">
              {challenge.expectedFlag}
            </code>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Deployment Instructions</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{challenge.deploymentNotes}</p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Developer Notes</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{challenge.devNotes}</p>
          </div>

          {/* Files */}
          {challenge.files.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Attached Files</h2>
              <div className="space-y-2">
                {challenge.files.map((file: any) => (
                  <a
                    key={file.id}
                    href={file.fileUrl}
                    download
                    className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-200 hover:bg-gray-100"
                  >
                    <span className="text-sm font-medium text-gray-900">{file.fileName}</span>
                    <span className="text-xs text-blue-600">Download</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {canEdit && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <Link
              href={`/admin/edit/${challenge.id}`}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
            >
              Edit Challenge
            </Link>
          </div>
        )}
      </div>

      {/* Feedback Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Feedback</h2>

        {/* Add Feedback Form */}
        <form onSubmit={handleSubmitFeedback} className="mb-8 p-6 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Feedback</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes *
              </label>
              <textarea
                required
                value={feedbackNotes}
                onChange={(e) => setFeedbackNotes(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Your feedback notes..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Error Logs (Optional)
              </label>
              <textarea
                value={feedbackLogs}
                onChange={(e) => setFeedbackLogs(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Any error logs or technical details..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Result *
              </label>
              <select
                value={feedbackResult}
                onChange={(e) => setFeedbackResult(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pass">Pass</option>
                <option value="fail">Fail</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>

        {/* Feedback List */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">
            All Feedback ({challenge.feedback.length})
          </h3>
          
          {challenge.feedback.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No feedback yet.</p>
          ) : (
            challenge.feedback.map((fb: any) => (
              <div key={fb.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="font-semibold text-gray-900">{fb.user.name}</span>
                    <span className="ml-2 px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                      {fb.user.role}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      fb.result === 'pass' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {fb.result.toUpperCase()}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(fb.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Notes:</p>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">{fb.notes}</p>
                  </div>
                  
                  {fb.logs && (
                    <div>
                      <p className="text-sm font-medium text-gray-700">Logs:</p>
                      <pre className="text-xs text-gray-600 bg-gray-50 p-2 rounded overflow-x-auto">
                        {fb.logs}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
