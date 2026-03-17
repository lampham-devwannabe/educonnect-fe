export const roles = {
  ADMIN: 'ADMIN',
  STAFF: 'STAFF',
  TUTOR: 'TUTOR',
  STUDENT: 'STUDENT',
  USER: 'USER',
} as const

export const apiResponseCodes = {
  SUCCESS: 1000,
} as const

export const message = {
  REQUIRED_FIELD: 'This field is required.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  PASSWORD_MIN_LENGTH: 'Password must be at least 8 characters long.',
  PASSWORD_CONFIRMATION: 'Password confirmation does not match.',
}

export const examConstants = {
  STATUS: {
    DRAFT: 'DRAFT',
    PUBLISHED: 'PUBLISHED',
    ARCHIVED: 'ARCHIVED',
  },
  QUIZ_TYPES: {
    MULTIPLE_CHOICE: 'MULTIPLE_CHOICE',
    SINGLE_CHOICE: 'SINGLE_CHOICE',
    TRUE_FALSE: 'TRUE_FALSE',
  },
  FIELDS: {
    SHORTQUIZ: 'Short quizz',
    REGULARTEST: 'Regular test',
    FINALTEST: 'Final test',
  },
  IMPORT_MODES: {
    APPEND: 'APPEND',
    REPLACE: 'REPLACE',
  },
} as const

export const examMessages = {
  CREATE_SUCCESS: 'Exam created successfully',
  UPDATE_SUCCESS: 'Exam updated successfully',
  DELETE_SUCCESS: 'Exam deleted successfully',
  QUIZ_CREATE_SUCCESS: 'Quiz created successfully',
  QUIZ_UPDATE_SUCCESS: 'Quiz updated successfully',
  QUIZ_DELETE_SUCCESS: 'Quiz deleted successfully',
  IMPORT_SUCCESS: 'Quizzes imported successfully',
  IMPORT_ERROR: 'Failed to import quizzes',
  TEMPLATE_DOWNLOAD_SUCCESS: 'Template downloaded successfully',
  TEMPLATE_DOWNLOAD_ERROR: 'Failed to download template',
  CONFIRM_DELETE: 'Are you sure you want to delete this item?',
  CONFIRM_REPLACE: 'This will replace all existing quizzes. Are you sure?',
  MIN_OPTIONS: 'At least 2 options are required',
  SELECT_CORRECT_ANSWER: 'Please select at least one correct answer',
  SELECT_FILE: 'Please select a file to import',
} as const

export const courseConstants = {
  TYPE: {
    ONLINE: 'ONLINE',
    SELF_PACED: 'SELF_PACED',
  },
  TYPE_LABELS: {
    ONLINE: 'Online',
    SELF_PACED: 'Self paced',
  },
  STATUS: {
    PLANNED: 'PLANNED',
    ONGOING: 'ONGOING',
    INACTIVE: 'INACTIVE',
  },
  STATUS_LABELS: {
    PLANNED: 'Planned',
    ONGOING: 'Ongoing',
    INACTIVE: 'Inactive',
  },
} as const

export const courseMessages = {
  CREATE_SUCCESS: 'Course created successfully',
  UPDATE_SUCCESS: 'Course updated successfully',
  DELETE_SUCCESS: 'Course deleted successfully',
  LOAD_ERROR: 'Failed to load course details',
  SAVE_ERROR: 'Failed to save course',
} as const
