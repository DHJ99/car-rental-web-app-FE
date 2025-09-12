'use client';

// Inspired by react-hot-toast library
import * as React from 'react';

// Local types to decouple from removed `components/ui/toast`
export type ToastActionElement = React.ReactElement | undefined;
export type ToastProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  duration?: number;
};

let toastLimit = 1;
let defaultDurationMs = 3000;
// Reasonable default: auto-remove dismissed toasts after 5s
let toastRemoveDelayMs = 5000;

export function configureToasts(options: {
  limit?: number;
  defaultDurationMs?: number;
  removeDelayMs?: number;
} = {}): void {
  if (typeof options.limit === 'number' && options.limit > 0) {
    toastLimit = options.limit;
  }
  if (typeof options.defaultDurationMs === 'number' && options.defaultDurationMs >= 0) {
    defaultDurationMs = options.defaultDurationMs;
  }
  if (typeof options.removeDelayMs === 'number' && options.removeDelayMs >= 0) {
    toastRemoveDelayMs = options.removeDelayMs;
  }
}

type ToasterToast = ToastProps & {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: ToastActionElement;
};

const actionTypes = {
  ADD_TOAST: 'ADD_TOAST',
  UPDATE_TOAST: 'UPDATE_TOAST',
  DISMISS_TOAST: 'DISMISS_TOAST',
  REMOVE_TOAST: 'REMOVE_TOAST',
} as const;

let count = 0;

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

type ActionType = typeof actionTypes;

type Action =
  | {
      type: ActionType['ADD_TOAST'];
      toast: ToasterToast;
    }
  | {
      type: ActionType['UPDATE_TOAST'];
      toast: Partial<ToasterToast>;
    }
  | {
      type: ActionType['DISMISS_TOAST'];
      toastId?: ToasterToast['id'];
    }
  | {
      type: ActionType['REMOVE_TOAST'];
      toastId?: ToasterToast['id'];
    };

interface State {
  toasts: ToasterToast[];
}

const removeTimeoutsByToastId = new Map<string, ReturnType<typeof setTimeout>>();
const autoDismissTimeoutsByToastId = new Map<string, ReturnType<typeof setTimeout>>();

const addToRemoveQueue = (toastId: string) => {
  if (removeTimeoutsByToastId.has(toastId)) {
    return;
  }

  const timeout = setTimeout(() => {
    removeTimeoutsByToastId.delete(toastId);
    dispatch({
      type: 'REMOVE_TOAST',
      toastId: toastId,
    });
  }, toastRemoveDelayMs);

  removeTimeoutsByToastId.set(toastId, timeout);
};

export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'ADD_TOAST':
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, toastLimit),
      };

    case 'UPDATE_TOAST':
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      };

    case 'DISMISS_TOAST': {
      const { toastId } = action;

      // ! Side effects ! - This could be extracted into a dismissToast() action,
      // but I'll keep it here for simplicity
      if (toastId) {
        addToRemoveQueue(toastId);
      } else {
        state.toasts.forEach((toast) => {
          addToRemoveQueue(toast.id);
        });
      }

      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId || toastId === undefined
            ? {
                ...t,
                open: false,
              }
            : t
        ),
      };
    }
    case 'REMOVE_TOAST':
      if (action.toastId === undefined) {
        // Clear all pending timeouts to avoid leaks
        removeTimeoutsByToastId.forEach((timeout, id) => {
          clearTimeout(timeout);
          removeTimeoutsByToastId.delete(id);
        });
        autoDismissTimeoutsByToastId.forEach((timeout, id) => {
          clearTimeout(timeout);
          autoDismissTimeoutsByToastId.delete(id);
        });
        return {
          ...state,
          toasts: [],
        };
      }
      // Clear timeouts for a specific toast
      const removeTimeout = removeTimeoutsByToastId.get(action.toastId);
      if (removeTimeout) {
        clearTimeout(removeTimeout);
        removeTimeoutsByToastId.delete(action.toastId);
      }
      const autoTimeout = autoDismissTimeoutsByToastId.get(action.toastId);
      if (autoTimeout) {
        clearTimeout(autoTimeout);
        autoDismissTimeoutsByToastId.delete(action.toastId);
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      };
  }
};

const listeners: Array<(state: State) => void> = [];

let memoryState: State = { toasts: [] };

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action);
  listeners.forEach((listener) => {
    listener(memoryState);
  });
}

type Toast = Omit<ToasterToast, 'id'>;

function toast({ ...props }: Toast) {
  const id = genId();

  const update = (props: ToasterToast) =>
    dispatch({
      type: 'UPDATE_TOAST',
      toast: { ...props, id },
    });
  const dismiss = () => dispatch({ type: 'DISMISS_TOAST', toastId: id });

  dispatch({
    type: 'ADD_TOAST',
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dismiss();
      },
    },
  });

  // Auto-dismiss after provided duration or defaultDurationMs
  const durationMs = typeof props.duration === 'number' ? props.duration : defaultDurationMs;
  if (durationMs > 0) {
    const timeout = setTimeout(() => {
      dismiss();
      autoDismissTimeoutsByToastId.delete(id);
    }, durationMs);
    autoDismissTimeoutsByToastId.set(id, timeout);
  }

  return {
    id: id,
    dismiss,
    update,
  };
}

function useToast() {
  const [state, setState] = React.useState<State>(memoryState);

  React.useEffect(() => {
    listeners.push(setState);
    return () => {
      const index = listeners.indexOf(setState);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }, []);

  return {
    ...state,
    toast,
    dismiss: (toastId?: string) => dispatch({ type: 'DISMISS_TOAST', toastId }),
  };
}

export { useToast, toast };
