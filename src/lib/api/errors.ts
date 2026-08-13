import { ApiError } from '@/lib/api/client';

const FRIENDLY_MESSAGES: Record<string, { title: string; description: string }> = {
  INVALID_CREDENTIALS: {
    title: 'Sign in failed',
    description: 'Email or password is incorrect. Please try again.',
  },
  UNAUTHORIZED: {
    title: 'Session expired',
    description: 'Please sign in again.',
  },
  RATE_LIMIT_EXCEEDED: {
    title: 'Rate Limit Reached',
    description: 'Too many requests sent. Please wait a minute before trying again.',
  },
  CONVERSATION_NOT_FOUND: {
    title: 'Conversation unavailable',
    description: 'This conversation could not be loaded.',
  },
  CUSTOMER_NOT_FOUND: {
    title: 'Customer not found',
    description: 'Customer data is unavailable for this ticket.',
  },
  TICKET_NOT_FOUND: {
    title: 'Ticket not found',
    description: 'This ticket may have been deleted or you lack access.',
  },
};

export function getFriendlyApiError(error: unknown): { title: string; description: string } {
  if (error instanceof ApiError) {
    const mapped = error.code ? FRIENDLY_MESSAGES[error.code] : undefined;
    if (mapped) return mapped;

    if (error.status === 429) {
      return {
        title: 'Rate Limit Reached',
        description: 'Too many requests sent in a short time. Please wait a minute before trying again.',
      };
    }

    if (error.status === 0 || error.message.includes('fetch')) {
      return {
        title: 'Unable to connect to support server',
        description: 'Check your connection and try again.',
      };
    }

    if (error.status >= 500) {
      return {
        title: 'Server error',
        description: 'Something went wrong on our end. Please try again.',
      };
    }

    if (error.status === 403) {
      return {
        title: 'Access denied',
        description: 'You do not have permission to perform this action.',
      };
    }

    return {
      title: 'Request failed',
      description: error.message || 'Please try again.',
    };
  }

  if (error instanceof Error) {
    return { title: 'Something went wrong', description: error.message };
  }

  return { title: 'Something went wrong', description: 'Please try again.' };
}

export function getSendMessageError(): { title: string; description: string } {
  return {
    title: 'Message could not be sent',
    description: 'Please try again. If the problem persists, check WhatsApp connection.',
  };
}
