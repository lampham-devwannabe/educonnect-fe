import React from 'react'

interface NewCardProps {
  name: string
  role: string
  description: string
  avatarUrl: string
  stats: {
    countriesVisited: number
    exhibitionsHeld: number
    rating: number
  }
  onExplorePortfolio?: () => void
  onMessage?: () => void
}

export const NewCard: React.FC<NewCardProps> = ({
  name,
  role,
  description,
  avatarUrl,
  stats,
  onExplorePortfolio,
  onMessage,
}) => {
  return (
    <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
      {/* Header Section */}
      <div className="mb-6 flex items-start gap-4">
        <img
          src={avatarUrl}
          alt={`${name} avatar`}
          className="h-16 w-16 rounded-2xl object-cover"
        />
        <div className="flex-1">
          <h2 className="text-xl font-bold text-gray-900">{name}</h2>
          <p className="text-sm text-gray-500">{role}</p>
        </div>
      </div>

      {/* Description */}
      <p className="mb-6 text-sm leading-relaxed text-gray-600">
        {description}
      </p>

      {/* Stats Section */}
      <div className="mb-6 flex items-center justify-between">
        <div className="text-center">
          <p className="text-xs font-medium text-gray-500">Countries Visited</p>
          <p className="text-2xl font-bold text-gray-900">
            {stats.countriesVisited}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs font-medium text-gray-500">Exhibitions Held</p>
          <p className="text-2xl font-bold text-gray-900">
            {stats.exhibitionsHeld}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs font-medium text-gray-500">Rating</p>
          <p className="text-2xl font-bold text-gray-900">{stats.rating}</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onExplorePortfolio}
          className="flex-1 rounded-full bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-gray-800 active:bg-gray-700"
        >
          Explore Portfolio
        </button>
        <button
          onClick={onMessage}
          className="flex-1 rounded-full bg-gray-200 px-6 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-300 active:bg-gray-400"
        >
          Message
        </button>
      </div>
    </div>
  )
}
