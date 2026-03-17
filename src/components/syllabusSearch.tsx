import React from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Search, Filter } from 'lucide-react'

interface SyllabusSearchProps {
  searchTerm: string
  statusFilter: string
  levelFilter: string
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onStatusChange: (value: string) => void
  onLevelChange: (value: string) => void
}

export function SyllabusSearch({
  searchTerm,
  statusFilter,
  levelFilter,
  onSearchChange,
  onStatusChange,
  onLevelChange,
}: SyllabusSearchProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 mb-8">
      <div className="relative flex-grow">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Search syllabi by name or description..."
          className="pl-10"
          value={searchTerm}
          onChange={onSearchChange}
        />
      </div>

      <div className="flex gap-2">
        <div className="w-40">
          <Select value={statusFilter} onValueChange={onStatusChange}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-40">
          <Select value={levelFilter} onValueChange={onLevelChange}>
            <SelectTrigger>
              <SelectValue placeholder="Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="Beginner">Beginner</SelectItem>
              <SelectItem value="Intermediate">Intermediate</SelectItem>
              <SelectItem value="Advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button variant="outline" className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          More Filters
        </Button>
      </div>
    </div>
  )
}
