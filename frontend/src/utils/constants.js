// Assistant configurations
export const ASSISTANTS = {
  education: {
    id: 'education',
    name: 'Education Assistant',
    description: 'Get help with your studies, solve doubts, and improve learning',
    icon: 'GraduationCap',
    color: 'blue'
  },
  healthcare: {
    id: 'healthcare',
    name: 'Healthcare Assistant',
    description: 'General health information and wellness guidance',
    icon: 'Heart',
    color: 'green'
  },
  career: {
    id: 'career',
    name: 'Career Assistant',
    description: 'Career guidance, skill development, and job preparation',
    icon: 'Briefcase',
    color: 'purple'
  },
  chatbot: {
    id: 'chatbot',
    name: 'AI Chatbot',
    description: 'General conversation and knowledge assistance',
    icon: 'MessageSquare',
    color: 'gray'
  }
};

// API endpoints
export const API_ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
    guest: '/auth/guest',
    me: '/auth/me'
  },
  profile: {
    get: '/profile',
    update: '/profile',
    delete: '/profile'
  },
  chat: {
    send: '/chat',
    regenerate: '/chat/regenerate',
    improve: '/chat/improve'
  },
  history: {
    list: '/history',
    get: '/history/:id',
    update: '/history/:id',
    delete: '/history/:id',
    clear: '/history'
  },
  upload: {
    image: '/upload/image'
  },
  transcribe: {
    audio: '/transcribe'
  },
  feedback: {
    add: '/messages/:id/feedback',
    update: '/messages/:id/feedback',
    delete: '/messages/:id/feedback'
  },
  settings: {
    get: '/settings',
    update: '/settings'
  },
  system: {
    health: '/health',
    ready: '/ready'
  }
};

// File types
export const FILE_TYPES = {
  IMAGE: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'],
  AUDIO: ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/webm']
};

// File size limits
export const FILE_SIZE_LIMITS = {
  IMAGE: 5 * 1024 * 1024, // 5MB
  AUDIO: 10 * 1024 * 1024 // 10MB
};

// Response styles for Education Assistant
export const RESPONSE_STYLES = {
  simple: 'Simple explanation',
  detailed: 'Detailed explanation',
  examReady: 'Exam-ready answer',
  stepByStep: 'Step-by-step explanation',
  notes: 'Short notes',
  example: 'Real-world example'
};

// Feedback reasons
export const FEEDBACK_REASONS = [
  { id: 'too_complicated', label: 'Too complicated' },
  { id: 'too_short', label: 'Too short' },
  { id: 'too_long', label: 'Too long' },
  { id: 'incorrect', label: 'Incorrect information' },
  { id: 'missing_examples', label: 'Missing examples' },
  { id: 'needs_clarification', label: 'Needs clarification' }
];

// Navigation items
export const NAVIGATION_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { id: 'new-chat', label: 'New Chat', icon: 'Plus' },
  { id: 'history', label: 'History', icon: 'Clock' },
  { id: 'education', label: 'Education Assistant', icon: 'GraduationCap' },
  { id: 'healthcare', label: 'Healthcare Assistant', icon: 'Heart' },
  { id: 'career', label: 'Career Assistant', icon: 'Briefcase' },
  { id: 'chatbot', label: 'AI Chatbot', icon: 'MessageSquare' },
  { id: 'search', label: 'Search Conversations', icon: 'Search' },
  { id: 'profile', label: 'Profile', icon: 'User' },
  { id: 'settings', label: 'Settings', icon: 'Settings' },
  { id: 'logout', label: 'Logout', icon: 'LogOut' }
];

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'Please login to continue.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'Resource not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  AI_SERVICE_UNAVAILABLE: 'AI service is temporarily unavailable.',
  QUOTA_EXCEEDED: 'AI quota exceeded. Please try again later.',
  RATE_LIMIT: 'Too many requests. Please wait a moment and try again.',
  FILE_TOO_LARGE: 'File size exceeds the limit.',
  UNSUPPORTED_FILE_TYPE: 'Unsupported file type.',
  MICROPHONE_PERMISSION_DENIED: 'Microphone permission denied.',
  TRANSCRIPTION_FAILED: 'Failed to transcribe audio.',
  CONVERSATION_NOT_FOUND: 'Conversation not found.',
  MESSAGE_NOT_FOUND: 'Message not found.',
  FEEDBACK_SUBMIT_FAILED: 'Failed to submit feedback.',
  IMPROVE_FAILED: 'Failed to improve response.'
};

// Success messages
export const SUCCESS_MESSAGES = {
  MESSAGE_SENT: 'Message sent successfully',
  FEEDBACK_SUBMITTED: 'Feedback submitted successfully',
  IMPROVE_SUCCESS: 'Response improved successfully',
  PROFILE_UPDATED: 'Profile updated successfully',
  SETTINGS_UPDATED: 'Settings updated successfully',
  CONVERSATION_DELETED: 'Conversation deleted successfully',
  HISTORY_CLEARED: 'History cleared successfully'
};

// Animation durations
export const ANIMATION_DURATIONS = {
  fast: 150,
  normal: 300,
  slow: 500
};

// Breakpoints
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
};

// Theme classes
export const THEME_CLASSES = {
  light: 'light',
  dark: 'dark'
};

// Storage keys
export const STORAGE_KEYS = {
  THEME: 'theme',
  TOKEN: 'token',
  REMEMBER_ME: 'rememberMe',
  USER_PREFERENCES: 'userPreferences',
  CHAT_HISTORY: 'chatHistory',
  SETTINGS: 'settings'
};
