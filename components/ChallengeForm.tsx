'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'

type ChallengeFormProps = {
  mode: 'create' | 'edit'
  challenge?: any
}

const categories = ['Web', 'Crypto', 'Pwn', 'Reverse', 'Forensics', 'Misc']
const difficulties = ['Easy', 'Medium', 'Hard']
const statuses = ['Draft', 'Testing', 'Approved']

export function ChallengeForm({ mode, challenge }: ChallengeFormProps) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  
  const [formData, setFormData] = useState({
    title: challenge?.title || '',
    description: challenge?.description || '',
    category: challenge?.category || 'Web',
    difficulty: challenge?.difficulty || 'Easy',
    status: challenge?.status || 'Draft',
    expectedFlag: challenge?.expectedFlag || '',
    deploymentNotes: challenge?.deploymentNotes || '',
    devNotes: challenge?.devNotes || '',
    version: challenge?.version || '1.0'
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const url = mode === 'create' 
        ? '/api/challenges' 
        : `/api/challenges/${challenge.id}`
      
      const method = mode === 'create' ? 'POST' : 'PUT'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const data = await response.json()
        router.push(`/challenge/${data.id}`)
        router.refresh()
      } else {
        const error = await response.json()
        alert(`Error: ${error.error || 'Failed to save challenge'}`)
      }
    } catch (error) {
      alert('An error occurred. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
      <div className="space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="SQL Injection Basics"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            required
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Detailed description of the challenge..."
          />
        </div>

        {/* Category, Difficulty, Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              id="category"
              name="category"
              required
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-2">
              Difficulty *
            </label>
            <select
              id="difficulty"
              name="difficulty"
              required
              value={formData.difficulty}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {difficulties.map((diff) => (
                <option key={diff} value={diff}>{diff}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
              Status *
            </label>
            <select
              id="status"
              name="status"
              required
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {statuses.map((stat) => (
                <option key={stat} value={stat}>{stat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Expected Flag */}
        <div>
          <label htmlFor="expectedFlag" className="block text-sm font-medium text-gray-700 mb-2">
            Expected Flag Format *
          </label>
          <input
            type="text"
            id="expectedFlag"
            name="expectedFlag"
            required
            value={formData.expectedFlag}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="FLAG{example_flag_format}"
          />
        </div>

        {/* Version */}
        <div>
          <label htmlFor="version" className="block text-sm font-medium text-gray-700 mb-2">
            Version
          </label>
          <input
            type="text"
            id="version"
            name="version"
            value={formData.version}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="1.0"
          />
        </div>

        {/* Deployment Notes */}
        <div>
          <label htmlFor="deploymentNotes" className="block text-sm font-medium text-gray-700 mb-2">
            Deployment Instructions
          </label>
          <textarea
            id="deploymentNotes"
            name="deploymentNotes"
            value={formData.deploymentNotes}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="How to deploy this challenge..."
          />
        </div>

        {/* Developer Notes */}
        <div>
          <label htmlFor="devNotes" className="block text-sm font-medium text-gray-700 mb-2">
            Developer Notes
          </label>
          <textarea
            id="devNotes"
            name="devNotes"
            value={formData.devNotes}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Internal notes for developers..."
          />
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Saving...' : mode === 'create' ? 'Create Challenge' : 'Update Challenge'}
          </button>
          
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  )
}
