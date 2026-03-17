import { useState } from 'react'
import { Upload, Download, FileSpreadsheet } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
import { importExams, getImportTemplate } from '@/services/api/examApi'
import { examConstants, examMessages } from '@/constants/const'

interface ImportQuizModalProps {
  isOpen: boolean
  onClose: () => void
  examId: number
  onSuccess: () => void
}

export default function ImportQuizModal({
  isOpen,
  onClose,
  examId,
  onSuccess,
}: ImportQuizModalProps) {
  const [file, setFile] = useState<File | null>(null)
  const [mode, setMode] = useState<string>(examConstants.IMPORT_MODES.APPEND)
  const [loading, setLoading] = useState(false)
  const [downloadingTemplate, setDownloadingTemplate] = useState(false)
  const { toast } = useToast()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Validate file type
      const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
        'text/csv',
      ]
      if (!validTypes.includes(selectedFile.type)) {
        toast({
          title: 'Invalid file type',
          description: 'Please select an Excel or CSV file',
          variant: 'destructive',
        })
        return
      }
      setFile(selectedFile)
    }
  }

  const handleDownloadTemplate = async () => {
    try {
      setDownloadingTemplate(true)
      const blob = await getImportTemplate()

      // Create download link from blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'quiz_import_template.xlsx'
      document.body.appendChild(link)
      link.click()

      // Cleanup
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      toast({
        title: 'Success',
        description: examMessages.TEMPLATE_DOWNLOAD_SUCCESS,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: examMessages.TEMPLATE_DOWNLOAD_ERROR,
        variant: 'destructive',
      })
    } finally {
      setDownloadingTemplate(false)
    }
  }

  const handleImport = async () => {
    if (!file) {
      toast({
        title: 'No file selected',
        description: examMessages.SELECT_FILE,
        variant: 'destructive',
      })
      return
    }

    if (mode === examConstants.IMPORT_MODES.REPLACE) {
      if (!confirm(examMessages.CONFIRM_REPLACE)) {
        return
      }
    }

    try {
      setLoading(true)
      await importExams(examId, mode, file)
      toast({
        title: 'Success',
        description: examMessages.IMPORT_SUCCESS,
      })
      onSuccess()
      onClose()
      setFile(null)
    } catch (error) {
      toast({
        title: 'Error',
        description: examMessages.IMPORT_ERROR,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setFile(null)
    setMode(examConstants.IMPORT_MODES.APPEND)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Import Quizzes
          </DialogTitle>
          <DialogDescription>
            Upload an Excel or CSV file to import multiple quizzes at once.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Download Template Section */}
          <div className="p-4 bg-muted rounded-lg space-y-3">
            <div className="flex items-start gap-3">
              <FileSpreadsheet className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-sm mb-1">
                  Download Import Template
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Use our template to format your quiz data correctly.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadTemplate}
                  disabled={downloadingTemplate}
                  className="w-full sm:w-auto"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {downloadingTemplate ? 'Downloading...' : 'Download Template'}
                </Button>
              </div>
            </div>
          </div>

          {/* Import Mode Selection */}
          <div className="space-y-2">
            <Label htmlFor="mode">Import Mode *</Label>
            <Select value={mode} onValueChange={setMode}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={examConstants.IMPORT_MODES.APPEND}>
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Append</span>
                    <span className="text-xs text-muted-foreground">
                      Add to existing quizzes
                    </span>
                  </div>
                </SelectItem>
                <SelectItem value={examConstants.IMPORT_MODES.REPLACE}>
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Replace</span>
                    <span className="text-xs text-muted-foreground">
                      Delete all existing quizzes
                    </span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="file">Select File *</Label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type="file"
                  id="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="file"
                  className="flex items-center justify-center gap-2 h-10 px-4 py-2 border border-input bg-background rounded-md cursor-pointer hover:bg-accent hover:text-accent-foreground"
                >
                  <Upload className="h-4 w-4" />
                  <span className="text-sm">
                    {file ? file.name : 'Choose file'}
                  </span>
                </label>
              </div>
              {file && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFile(null)}
                  className="shrink-0"
                >
                  Clear
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Supported formats: .xlsx, .xls, .csv
            </p>
          </div>

          {/* Instructions */}
          <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="font-medium text-sm text-blue-900 dark:text-blue-100 mb-2">
              Import Instructions:
            </h4>
            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
              <li>Download and fill out the template</li>
              <li>Include question text, type, and options</li>
              <li>Mark correct answers clearly</li>
              <li>Save as Excel (.xlsx) or CSV format</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={!file || loading}
              className="w-full sm:flex-1"
            >
              {loading ? 'Importing...' : 'Import Quizzes'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
