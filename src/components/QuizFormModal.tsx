import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/useToast'
import { createQuiz, updateQuiz } from '@/services/api/examApi'
import { examConstants, examMessages, message } from '@/constants/const'
import type { Quiz, QuizRequest } from '@/models/exam'

interface QuizFormModalProps {
  isOpen: boolean
  onClose: () => void
  quiz: Quiz | null
  examId: number
  nextOrderNo: number
  onSuccess: () => void
}

interface OptionForm {
  text: string
  isCorrect: boolean
}

interface QuizFormData {
  text: string
  type: string
  validAnswer: string
  explanation: string
  options: OptionForm[]
}

export default function QuizFormModal({
  isOpen,
  onClose,
  quiz,
  examId,
  nextOrderNo,
  onSuccess,
}: QuizFormModalProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    reset,
    formState: { errors },
  } = useForm<QuizFormData>({
    defaultValues: {
      text: '',
      type: examConstants.QUIZ_TYPES.MULTIPLE_CHOICE,
      validAnswer: '',
      explanation: '',
      options: [
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'options',
  })

  const questionType = watch('type')
  const options = watch('options')

  useEffect(() => {
    if (isOpen) {
      setOptionsError(null)
      if (quiz) {
        setValue('text', quiz.text)
        setValue('type', quiz.type)
        setValue('validAnswer', quiz.validAnswer)
        setValue('explanation', quiz.explanation || '')
        setValue(
          'options',
          quiz.options.map(opt => ({
            text: opt.text,
            isCorrect: opt.isCorrect,
          }))
        )
      } else {
        reset({
          text: '',
          type: examConstants.QUIZ_TYPES.MULTIPLE_CHOICE,
          validAnswer: '',
          explanation: '',
          options: [
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
          ],
        })
      }
    } else {
      reset()
      setOptionsError(null)
    }
  }, [isOpen, quiz, setValue, reset])

  // Auto-set True/False options when TRUE_FALSE type is selected
  useEffect(() => {
    if (questionType === examConstants.QUIZ_TYPES.TRUE_FALSE) {
      setValue('options', [
        { text: 'True', isCorrect: false },
        { text: 'False', isCorrect: false },
      ])
    }
  }, [questionType, setValue])

  // Handle single choice selection (radio button behavior)
  const handleSingleChoiceChange = (index: number) => {
    const newOptions = options.map((opt, idx) => ({
      ...opt,
      isCorrect: idx === index,
    }))
    setValue('options', newOptions)
  }

  // Handle multiple choice selection (checkbox behavior)
  const handleMultipleChoiceChange = (index: number, checked: boolean) => {
    setValue(`options.${index}.isCorrect`, checked)
  }

  const isSingleChoice = questionType === examConstants.QUIZ_TYPES.SINGLE_CHOICE
  const isMultipleChoice =
    questionType === examConstants.QUIZ_TYPES.MULTIPLE_CHOICE
  const isTrueFalse = questionType === examConstants.QUIZ_TYPES.TRUE_FALSE

  const [optionsError, setOptionsError] = useState<string | null>(null)

  const onSubmit = async (data: QuizFormData) => {
    setOptionsError(null)

    // Validate minimum options (not applicable for TRUE_FALSE)
    if (!isTrueFalse && data.options.length < 2) {
      setOptionsError(examMessages.MIN_OPTIONS)
      return
    }

    // Validate at least one correct answer for choice questions
    if (isSingleChoice || isMultipleChoice || isTrueFalse) {
      if (!data.options.some(opt => opt.isCorrect)) {
        setOptionsError(examMessages.SELECT_CORRECT_ANSWER)
        return
      }

      // Validate exactly one correct answer for single choice and TRUE_FALSE
      if (isSingleChoice || isTrueFalse) {
        const correctCount = data.options.filter(opt => opt.isCorrect).length
        if (correctCount !== 1) {
          setOptionsError('Please select exactly one correct answer')
          return
        }
      }
    }

    try {
      setLoading(true)
      const quizData: QuizRequest = {
        examId,
        text: data.text,
        orderNo: quiz?.orderNo || nextOrderNo,
        type: data.type,
        validAnswer: data.validAnswer,
        explanation: data.explanation,
        options: data.options.map((opt, idx) => ({
          quizId: quiz?.options[idx]?.quizId || 0,
          text: opt.text,
          isCorrect: opt.isCorrect,
        })),
      }

      if (quiz) {
        await updateQuiz(quiz.quizId, examId, quizData)
        toast({
          title: 'Success',
          description: examMessages.QUIZ_UPDATE_SUCCESS,
        })
      } else {
        await createQuiz(quizData)
        toast({
          title: 'Success',
          description: examMessages.QUIZ_CREATE_SUCCESS,
        })
      }
      onSuccess()
      onClose()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save quiz',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{quiz ? 'Edit Quiz' : 'Create New Quiz'}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 md:space-y-6"
        >
          <div className="space-y-2">
            <Label htmlFor="text">Question *</Label>
            <Textarea
              {...register('text', { required: true })}
              placeholder="Enter your question"
              rows={3}
            />
            {errors.text && (
              <p className="text-sm text-destructive">
                {message.REQUIRED_FIELD}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Question Type *</Label>
              <Select
                value={watch('type')}
                onValueChange={value => setValue('type', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(examConstants.QUIZ_TYPES).map(type => (
                    <SelectItem key={type} value={type}>
                      {type.replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {isSingleChoice && '✓ Single choice: Select one correct answer'}
                {isMultipleChoice &&
                  '✓ Multiple choice: Select one or more correct answers'}
                {isTrueFalse && '✓ True/False: Select True or False'}
                {!isSingleChoice &&
                  !isMultipleChoice &&
                  !isTrueFalse &&
                  'Choose question type'}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="validAnswer">Valid Answer</Label>
              <Input
                {...register('validAnswer')}
                placeholder="Enter valid answer"
              />
            </div>
          </div>

          {/* Options Section */}
          {(isSingleChoice || isMultipleChoice || isTrueFalse) && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Options *</Label>
                {isSingleChoice && (
                  <span className="text-xs text-muted-foreground">
                    Select exactly one correct answer
                  </span>
                )}
                {isMultipleChoice && (
                  <span className="text-xs text-muted-foreground">
                    Select one or more correct answers
                  </span>
                )}
                {isTrueFalse && (
                  <span className="text-xs text-muted-foreground">
                    Select True or False
                  </span>
                )}
              </div>

              <div className="space-y-3">
                {isSingleChoice || isTrueFalse ? (
                  // Single Choice & True/False - Radio buttons
                  <RadioGroup
                    value={options.findIndex(opt => opt.isCorrect).toString()}
                    onValueChange={value =>
                      handleSingleChoiceChange(parseInt(value))
                    }
                  >
                    {fields.map((field, index) => (
                      <div key={field.id} className="flex flex-col gap-1">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="flex items-center gap-2 flex-1">
                            <RadioGroupItem
                              value={index.toString()}
                              id={`option-${index}`}
                            />
                            {isTrueFalse ? (
                              <div className="flex-1 flex items-center h-10 px-3 border rounded-md bg-muted">
                                <span className="font-medium">
                                  {options[index]?.text}
                                </span>
                              </div>
                            ) : (
                              <Input
                                {...register(`options.${index}.text`, {
                                  required: true,
                                })}
                                placeholder={`Option ${index + 1}`}
                                className={`flex-1 ${
                                  errors.options?.[index]?.text
                                    ? 'border-destructive'
                                    : ''
                                }`}
                              />
                            )}
                          </div>
                          {!isTrueFalse && fields.length > 2 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => remove(index)}
                              className="h-10 w-10 flex-shrink-0"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        {errors.options?.[index]?.text && (
                          <p className="text-sm text-destructive ml-6">
                            {message.REQUIRED_FIELD}
                          </p>
                        )}
                      </div>
                    ))}
                  </RadioGroup>
                ) : (
                  // Multiple Choice - Checkboxes
                  fields.map((field, index) => (
                    <div key={field.id} className="flex flex-col gap-1">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <div className="flex items-center gap-2 flex-1">
                          <Checkbox
                            checked={watch(`options.${index}.isCorrect`)}
                            onCheckedChange={checked =>
                              handleMultipleChoiceChange(
                                index,
                                checked as boolean
                              )
                            }
                          />
                          <Input
                            {...register(`options.${index}.text`, {
                              required: true,
                            })}
                            placeholder={`Option ${index + 1}`}
                            className={`flex-1 ${
                              errors.options?.[index]?.text
                                ? 'border-destructive'
                                : ''
                            }`}
                          />
                        </div>
                        {fields.length > 2 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(index)}
                            className="h-10 w-10 flex-shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      {errors.options?.[index]?.text && (
                        <p className="text-sm text-destructive ml-6">
                          {message.REQUIRED_FIELD}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>

              {!isTrueFalse && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => append({ text: '', isCorrect: false })}
                  className="w-full sm:w-auto mt-2"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Option
                </Button>
              )}
              {optionsError && (
                <p className="text-sm text-destructive mt-2 font-medium">
                  {optionsError}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="explanation">Explanation (Optional)</Label>
            <Textarea
              {...register('explanation')}
              placeholder="Explain the correct answer"
              rows={3}
            />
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
              {loading ? 'Saving...' : quiz ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
