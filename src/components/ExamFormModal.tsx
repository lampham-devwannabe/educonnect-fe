import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/useToast'
import { createExam, updateExam } from '@/services/api/examApi'
import { examConstants, examMessages, message } from '@/constants/const'
import type { Exam } from '@/models/exam'

interface ExamFormModalProps {
  isOpen: boolean
  onClose: () => void
  exam: Exam | null
  lessonId: number
  tutorClassId: number
  onSuccess: () => void
}

interface ExamFormData {
  field: string
  status: string
}

export default function ExamFormModal({
  isOpen,
  onClose,
  exam,
  lessonId,
  onSuccess,
  tutorClassId,
}: ExamFormModalProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ExamFormData>({
    defaultValues: {
      field: examConstants.FIELDS.REGULARTEST,
      status: examConstants.STATUS.DRAFT,
    },
  })

  useEffect(() => {
    if (exam) {
      setValue('field', exam.field)
      setValue('status', exam.status)
    } else {
      reset()
    }
  }, [exam, setValue, reset])

  const onSubmit = async (data: ExamFormData) => {
    try {
      setLoading(true)
      if (exam) {
        await updateExam(
          exam.examId,
          lessonId,
          data.status,
          data.field,
          exam.tutorClassId
        )
        toast({
          title: 'Success',
          description: examMessages.UPDATE_SUCCESS,
        })
      } else {
        await createExam(lessonId, data.status, data.field, tutorClassId)
        toast({
          title: 'Success',
          description: examMessages.CREATE_SUCCESS,
        })
      }
      onSuccess()
      onClose()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save exam',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{exam ? 'Edit Exam' : 'Create New Exam'}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 md:space-y-6"
        >
          <div className="space-y-2">
            <Label htmlFor="field">Field *</Label>
            <Select
              value={watch('field')}
              onValueChange={value => setValue('field', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select field" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(examConstants.FIELDS).map(field => (
                  <SelectItem key={field} value={field}>
                    {field}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.field && (
              <p className="text-sm text-destructive">
                {message.REQUIRED_FIELD}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status *</Label>
            <Select
              value={watch('status')}
              onValueChange={value => setValue('status', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(examConstants.STATUS).map(status => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.status && (
              <p className="text-sm text-destructive">
                {message.REQUIRED_FIELD}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="w-full sm:flex-1"
            >
              {loading ? 'Saving...' : exam ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
