import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
  Search,
  Star,
  Clock,
  X,
  Loader2,
  ChevronDown,
  Check,
} from 'lucide-react'
import { getSubjectWithSyllabusLevel } from '@/services/api/syllabusApi'
import { fetchTagList } from '@/services/api/tagApi'
import { useTranslation } from 'react-i18next'
import { useMemo } from 'react'

// Multi-Select ComboBox Component
interface MultiSelectComboBoxProps {
  options: Array<{ id: string; name: string }>
  selectedValues: string[]
  onSelectionChange: (newSelection: string[]) => void
  placeholder: string
  noOptionsMessage?: string
  isLoading?: boolean
  disabled?: boolean
}

function MultiSelectComboBox({
  options,
  selectedValues,
  onSelectionChange,
  placeholder,
  noOptionsMessage = 'No options available',
  isLoading = false,
  disabled = false,
}: MultiSelectComboBoxProps) {
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  // Filter options based on search query
  const filteredOptions = options.filter(option =>
    option.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Toggle selection of an option
  const toggleOption = (id: string) => {
    if (selectedValues.includes(id)) {
      onSelectionChange(selectedValues.filter(v => v !== id))
    } else {
      onSelectionChange([...selectedValues, id])
    }
  }

  // Clear all selections
  const clearAll = () => {
    onSelectionChange([])
    setSearchQuery('')
  }

  // Select all filtered options
  const selectAllFiltered = () => {
    const newSelection = [...selectedValues]

    filteredOptions.forEach(option => {
      if (!newSelection.includes(option.id)) {
        newSelection.push(option.id)
      }
    })

    onSelectionChange(newSelection)
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger/Input */}
      <div
        className={`flex items-center justify-between border rounded-md px-3 py-2 ${disabled
          ? 'bg-gray-100 cursor-not-allowed border-gray-200'
          : 'bg-white cursor-pointer hover:bg-gray-50'
          }`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <div className="flex-1 flex items-center gap-2">
          <Search
            className={`h-4 w-4 ${disabled ? 'text-gray-300' : 'text-gray-400'
              }`}
          />
          {selectedValues.length > 0 ? (
            <span
              className={`text-sm ${disabled ? 'text-gray-400' : 'text-blue-600 font-medium'
                }`}
            >
              {selectedValues.length} {t('filter.selected')}
            </span>
          ) : (
            <span
              className={`text-sm ${disabled ? 'text-gray-400' : 'text-gray-500'
                }`}
            >
              {disabled ? t('filter.selectSubjectFirst') : placeholder}
            </span>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 ${disabled ? 'text-gray-300' : 'text-gray-500'
            } transition-transform ${isOpen ? 'transform rotate-180' : ''}`}
        />
      </div>

      {/* Dropdown - chỉ hiển thị khi không disabled và đang mở */}
      {!disabled && isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 border rounded-md shadow-md bg-white z-[9999] py-2">
          <div className="px-3 pb-2">
            <Input
              placeholder={t('filter.search')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="text-sm"
              autoFocus
            />
          </div>

          <div className="px-3 py-1 flex items-center justify-between border-b mb-1">
            <span className="text-xs text-gray-500">
              {filteredOptions.length} {t('filter.options')}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs"
                onClick={selectAllFiltered}
              >
                {t('filter.selectAll')}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs text-red-600 hover:text-red-700"
                onClick={clearAll}
              >
                {t('filter.clear')}
              </Button>
            </div>
          </div>

          <div className="max-h-[200px] overflow-y-auto">
            {isLoading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
              </div>
            ) : filteredOptions.length > 0 ? (
              filteredOptions.map(option => (
                <div
                  key={option.id}
                  className={`px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-gray-50 ${selectedValues.includes(option.id) ? 'bg-blue-50' : ''
                    }`}
                  onClick={() => toggleOption(option.id)}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-4 h-4 rounded-sm border flex items-center justify-center ${selectedValues.includes(option.id)
                        ? 'bg-blue-600 border-blue-600'
                        : 'border-gray-300'
                        }`}
                    >
                      {selectedValues.includes(option.id) && (
                        <Check className="h-3 w-3 text-white" />
                      )}
                    </div>
                    <span className="text-sm">{option.name}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-3 py-4 text-center text-sm text-gray-500">
                {searchQuery ? t('filter.noMatchesFound') : noOptionsMessage}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Selected items display */}
      {!disabled && selectedValues.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {selectedValues.map(value => {
            const option = options.find(opt => opt.id === value)
            if (!option) return null

            return (
              <Badge
                key={value}
                variant="outline"
                className="flex items-center gap-1 bg-blue-50"
              >
                <span className="text-xs text-blue-700">{option.name}</span>
                <X
                  className="h-3 w-3 cursor-pointer text-blue-700 hover:text-red-500"
                  onClick={e => {
                    e.stopPropagation()
                    toggleOption(value)
                  }}
                />
              </Badge>
            )
          })}
        </div>
      )}
    </div>
  )
}

// Interface cho AvailabilityRange
export interface AvailabilityRange {
  day: string
  startTime: string
  endTime: string
}

// Cập nhật cấu trúc trạng thái bộ lọc
export interface FilterState {
  query: string
  subject: string
  levels: string[]
  tags: string[] // Now stores tag names instead of IDs
  rating: number | null
  availabilities: AvailabilityRange[]
  price: {
    min: number
    max: number
  }
  page: number
  size: number
}

// Props cho component filter
interface TutorFilterProps {
  filters: FilterState
  onFilterChange: (newFilters: Partial<FilterState>) => void
  onApplyFilters: () => void
  onResetFilters: () => void
  isGuest?: boolean // Add this prop
}

export default function TutorFilter({
  filters,
  onFilterChange,
  onApplyFilters,
  onResetFilters,
  isGuest = false, // Default to false
}: TutorFilterProps) {
  const [selectedDay, setSelectedDay] = useState<string>('')
  const [startTime, setStartTime] = useState<string>('07:00')
  const [endTime, setEndTime] = useState<string>('22:00')
  const [timeError, setTimeError] = useState<string>('')
  const { t, i18n } = useTranslation()

  // State cho danh sách subjects, levels, và tags từ API
  const [subjects, setSubjects] = useState<
    { subjectId: number; name: string }[]
  >([])
  const [availableLevels, setAvailableLevels] = useState<string[]>([])
  const [availableTags, setAvailableTags] = useState<
    { id: string; name: string }[]
  >([])

  const [subjectsWithLevels, setSubjectsWithLevels] = useState<{
    [subjectName: string]: {
      subjectId: number
      levels: string[]
    }
  }>({})
  const [loading, setLoading] = useState<boolean>(false)

  // Translated weekDays array
  const weekDays = useMemo(() => [
    { id: 'monday', name: t('filter.weekdays.monday') },
    { id: 'tuesday', name: t('filter.weekdays.tuesday') },
    { id: 'wednesday', name: t('filter.weekdays.wednesday') },
    { id: 'thursday', name: t('filter.weekdays.thursday') },
    { id: 'friday', name: t('filter.weekdays.friday') },
    { id: 'saturday', name: t('filter.weekdays.saturday') },
    { id: 'sunday', name: t('filter.weekdays.sunday') },
  ], [t])

  // Fetch tags when component mounts
  useEffect(() => {
    const loadTags = async () => {
      try {
        const response = await fetchTagList(0, 100, 'nameEn', 'asc')
        if (response?.content) {
          // Map tags to the format expected by the component
          // Use tag name as both id and name (we'll store names in filter)
          const tags = response.content.map(tag => {
            const tagName = i18n.language === 'vi' ? tag.nameVi : tag.nameEn
            return {
              id: tagName, // Use name as ID
              name: tagName,
            }
          })
          setAvailableTags(tags)
        }
      } catch (error) {
        console.error('Error loading tags:', error)
      }
    }

    loadTags()
  }, [i18n.language])

  // Fetch subjects with levels when component mounts
  useEffect(() => {
    const fetchSubjectsWithLevels = async () => {
      setLoading(true)
      try {
        const data = await getSubjectWithSyllabusLevel()
        if (data) {
          const subjectLevelsMap: {
            [key: string]: { subjectId: number; levels: string[] }
          } = {}

          data.forEach((item: any) => {
            subjectLevelsMap[item.name] = {
              subjectId: item.subjectId,
              levels: item.syllabuses || [],
            }
          })

          setSubjectsWithLevels(subjectLevelsMap)

          setSubjects(
            data.map((item: any) => ({
              subjectId: item.subjectId,
              name: item.name,
            }))
          )
        }
      } catch (error) {
        console.error('Error fetching subjects with levels:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSubjectsWithLevels()
  }, [i18n.language])

  // FIX: Sync availableLevels whenever filters.subject changes or subjectsWithLevels is loaded
  useEffect(() => {
    if (
      filters.subject &&
      filters.subject !== 'all' &&
      subjectsWithLevels[filters.subject]
    ) {
      setAvailableLevels(subjectsWithLevels[filters.subject].levels || [])
    } else {
      setAvailableLevels([])
    }
  }, [filters.subject, subjectsWithLevels])

  // Updated function to handle subject change - now uses name
  const handleSubjectChange = (value: string) => {
    // Only update subject and levels, NOT query
    onFilterChange({
      subject: value,
      levels:
        value === 'all'
          ? []
          : filters.levels.filter(level =>
            subjectsWithLevels[value]?.levels.includes(level)
          ),
    })

    // Update available levels will be handled by useEffect above
  }

  // Thêm availability mới vào bộ lọc
  const addAvailability = () => {
    if (!selectedDay) return

    // Validate: startTime must be before endTime
    const startHour = parseInt(startTime.split(':')[0])
    const endHour = parseInt(endTime.split(':')[0])

    if (startHour >= endHour) {
      setTimeError(t('filter.timeError'))
      return
    }

    setTimeError('')

    const newAvailability = {
      day: selectedDay,
      startTime: startTime,
      endTime: endTime,
    }

    onFilterChange({
      availabilities: [...filters.availabilities, newAvailability],
    })

    // Reset các trường sau khi thêm
    setSelectedDay('')
  }

  // Xóa availability khỏi bộ lọc
  const removeAvailability = (index: number) => {
    onFilterChange({
      availabilities: filters.availabilities.filter((_, i) => i !== index),
    })
  }

  // Cập nhật rating
  const handleRatingChange = (value: number, checked: boolean): void => {
    onFilterChange({
      rating: checked ? value : null,
    })
  }

  // Chuyển đổi availableLevels sang định dạng phù hợp với ComboBox
  const levelOptions = availableLevels.map(level => ({
    id: level,
    name: level,
  }))

  return (
    <div className="space-y-6">
      {/* Search - Disabled for guests */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
        <Input
          value={filters.query || ''}
          onChange={e => onFilterChange({ query: e.target.value })}
          placeholder={
            isGuest ? t('filter.loginToSearch') : t('filter.searchTutors')
          }
          className="pl-9"
          disabled={isGuest}
        />
      </div>

      {/* Subject Selection - Always enabled - Now searchable */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3">
          {t('filter.subject')}
        </h3>
        {loading ? (
          <div className="flex justify-center p-2">
            <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
          </div>
        ) : (
          <SearchableSubjectSelect
            subjects={subjects}
            selectedSubject={filters.subject}
            onSubjectChange={handleSubjectChange}
            placeholder={t('filter.selectSubject')}
          />
        )}
      </div>

      {!isGuest && (
        <>
          <Separator />

          {/* Level Multi-Selection ComboBox */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              {t('filter.levels')}
            </h3>
            <MultiSelectComboBox
              key={`levels-${filters.subject}-${availableLevels.length}`}
              options={levelOptions}
              selectedValues={filters.levels}
              onSelectionChange={newSelection =>
                onFilterChange({ levels: newSelection })
              }
              placeholder={t('filter.selectLevels')}
              noOptionsMessage={
                filters.subject && filters.subject !== 'all'
                  ? t('filter.noLevelsAvailable')
                  : t('filter.pleaseSelectSubject')
              }
              isLoading={loading}
              disabled={!filters.subject || filters.subject === 'all'}
            />
          </div>

          <Separator />

          {/* Tags Multi-Selection ComboBox */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              {t('filter.tags')}
            </h3>
            <MultiSelectComboBox
              options={availableTags}
              selectedValues={filters.tags}
              onSelectionChange={newSelection =>
                onFilterChange({ tags: newSelection })
              }
              placeholder={t('filter.selectTags')}
              isLoading={availableTags.length === 0}
            />
          </div>

          <Separator />

          {/* Rating */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              {t('filter.minimumRating')}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[5, 4, 3, 2].map(star => (
                <div
                  key={star}
                  className={`
                    border rounded-md px-4 py-2 text-sm cursor-pointer flex items-center justify-center gap-1
                    ${filters.rating === star
                      ? 'bg-blue-50 border-blue-200 text-blue-600'
                      : 'bg-white hover:bg-gray-50 border-gray-200'
                    }
                  `}
                  onClick={() =>
                    handleRatingChange(star, filters.rating !== star)
                  }
                >
                  <Star
                    className={`h-4 w-4 ${filters.rating === star
                      ? 'fill-blue-500'
                      : 'fill-yellow-400'
                      }`}
                  />
                  <span>{star}+</span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Price Range */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              {t('filter.priceRange')}
            </h3>
            <div className="flex gap-2 items-center">
              <div className="flex-1">
                <Label className="text-xs mb-1 block">{t('filter.min')}</Label>
                <Input
                  type="text"
                  value={(filters.price?.min || 0).toLocaleString('vi-VN')}
                  onChange={e => {
                    const value = e.target.value.replace(/\D/g, '')
                    onFilterChange({
                      price: {
                        min: Number(value) || 0,
                        max: filters.price?.max,
                      },
                    })
                  }}
                  placeholder="0"
                />
              </div>
              <span className="pt-6">-</span>
              <div className="flex-1">
                <Label className="text-xs mb-1 block">{t('filter.max')}</Label>
                <Input
                  type="text"
                  value={(filters.price?.max || 500000).toLocaleString('vi-VN')}
                  onChange={e => {
                    const value = e.target.value.replace(/\D/g, '')
                    onFilterChange({
                      price: {
                        min: filters.price?.min || 0,
                        max: Number(value) || 0,
                      },
                    })
                  }}
                  placeholder="500.000"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Availability */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              {t('filter.availability')}
            </h3>

            {/* Day selection */}
            <div className="space-y-3 mb-4">
              <Select value={selectedDay} onValueChange={setSelectedDay}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t('filter.selectDay')} />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  side="bottom"
                  align="start"
                  className="z-[9999]"
                >
                  {weekDays.map(day => (
                    <SelectItem key={day.id} value={day.id}>
                      {day.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Time range */}
              <div className="flex gap-2 items-center">
                <div className="flex-1">
                  <Label className="text-xs mb-1 block">
                    {t('filter.startTime')}
                  </Label>
                  <TimePicker time={startTime} setTime={setStartTime} />
                </div>
                <span className="pt-6">-</span>
                <div className="flex-1">
                  <Label className="text-xs mb-1 block">
                    {t('filter.endTime')}
                  </Label>
                  <TimePicker time={endTime} setTime={setEndTime} />
                </div>
              </div>

              {/* Time validation error */}
              {timeError && (
                <p className="text-xs text-red-500">{timeError}</p>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={addAvailability}
                disabled={!selectedDay}
              >
                {t('filter.addAvailability')}
              </Button>
            </div>

            {/* Selected availabilities */}
            {filters.availabilities.length > 0 && (
              <div className="space-y-2 mb-2">
                <h4 className="text-xs text-gray-500">
                  {t('filter.selectedTimeSlots')}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {filters.availabilities.map((avail, idx) => {
                    const dayName =
                      weekDays.find(d => d.id === avail.day)?.name || avail.day
                    return (
                      <Badge
                        key={idx}
                        variant="secondary"
                        className="flex gap-1 items-center"
                      >
                        <Clock className="h-3 w-3" />
                        {dayName} {avail.startTime}-{avail.endTime}
                        <button
                          onClick={() => removeAvailability(idx)}
                          className="ml-1 text-gray-500 hover:text-red-500"
                        >
                          ×
                        </button>
                      </Badge>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </>
      )
      }

      <Button
        variant="outline"
        className="w-full mt-4"
        onClick={onApplyFilters}
      >
        {t('filter.applyFilters')}
      </Button>

      <Button variant="outline" className="w-full" onClick={onResetFilters}>
        {t('filter.resetFilters')}
      </Button>
    </div >
  )
}

// Searchable Subject Select Component
interface SearchableSubjectSelectProps {
  subjects: Array<{ subjectId: number; name: string }>
  selectedSubject: string
  onSubjectChange: (value: string) => void
  placeholder: string
}

function SearchableSubjectSelect({
  subjects,
  selectedSubject,
  onSubjectChange,
  placeholder,
}: SearchableSubjectSelectProps) {
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  // Filter subjects based on search query
  const filteredSubjects = subjects.filter(subject =>
    subject.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Get selected subject name for display
  const selectedSubjectName =
    subjects.find(s => s.name === selectedSubject)?.name || placeholder

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (value: string) => {
    onSubjectChange(value)
    setIsOpen(false)
    setSearchQuery('')
  }

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger */}
      <div
        className="flex items-center justify-between border rounded-md px-3 py-2 bg-white cursor-pointer hover:bg-gray-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-sm">{selectedSubjectName}</span>
        <ChevronDown
          className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? 'transform rotate-180' : ''}`}
        />
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 border rounded-md shadow-md bg-white z-[9999] py-2">
          <div className="px-3 pb-2">
            <Input
              placeholder={t('filter.searchSubjects')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="text-sm"
              autoFocus
            />
          </div>

          <div className="max-h-[200px] overflow-y-auto">
            {/* Filtered Subjects */}
            {filteredSubjects.length > 0 ? (
              filteredSubjects.map(subject => (
                <div
                  key={subject.subjectId}
                  className={`px-3 py-2 cursor-pointer hover:bg-gray-50 ${selectedSubject === subject.name ? 'bg-blue-50' : ''}`}
                  onClick={() => handleSelect(subject.name)}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{subject.name}</span>
                    {selectedSubject === subject.name && (
                      <Check className="h-4 w-4 text-blue-600" />
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="px-3 py-4 text-center text-sm text-gray-500">
                {t('filter.noSubjectsFound')}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// Component TimePicker đơn giản - Limited to 7:00-22:00
function TimePicker({
  time,
  setTime,
}: {
  time: string
  setTime: (time: string) => void
}) {
  const { t } = useTranslation()
  // Generate hours from 7 to 22
  const hours = Array.from({ length: 16 }, (_, i) => i + 7)

  return (
    <Select value={time} onValueChange={setTime}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={t('filter.selectTime')} />
      </SelectTrigger>
      <SelectContent
        position="popper"
        side="bottom"
        align="start"
        className="z-[9999]"
      >
        {hours.map(hour => (
          <SelectItem
            key={hour}
            value={`${hour.toString().padStart(2, '0')}:00`}
          >
            {`${hour.toString().padStart(2, '0')}:00`}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
