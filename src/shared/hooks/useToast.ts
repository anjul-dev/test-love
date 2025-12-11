import * as React from "react";

import type {
  ToastActionElement,
  ToastProps,
} from "@/shared/components/UI/Toast";

const TOAST_LIMIT = 1;
const TOAST_REMOVE_DELAY = 3000;

type ToasterToast = ToastProps & {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: ToastActionElement;
};

let count = 0;

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

type ActionType = {
  ADD_TOAST: "ADD_TOAST";
  UPDATE_TOAST: "UPDATE_TOAST";
  DISMISS_TOAST: "DISMISS_TOAST";
  REMOVE_TOAST: "REMOVE_TOAST";
};

type Action =
  | {
      type: ActionType["ADD_TOAST"];
      toast: ToasterToast;
    }
  | {
      type: ActionType["UPDATE_TOAST"];
      toast: Partial<ToasterToast>;
    }
  | {
      type: ActionType["DISMISS_TOAST"];
      toastId?: ToasterToast["id"];
    }
  | {
      type: ActionType["REMOVE_TOAST"];
      toastId?: ToasterToast["id"];
    };

type State = {
  toasts: ToasterToast[];
};

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Manages the lifecycle of a toast notification by scheduling its removal.
 * @example
 * scheduleToastRemoval("toast123")
 * undefined
 * @param {string} toastId - The unique identifier for the toast notification.
 * @returns {void} Does not return a value.
 * @description
 *   - Checks if a toast with the given ID is already scheduled for removal and exits early if so.
 *   - Utilizes a timeout to delay the removal of the toast.
 *   - Dispatches an action to remove the toast when the timeout completes.
 *   - Stores the timeout in a map to track scheduled removals.
 */
const addToRemoveQueue = (toastId: string) => {
  if (toastTimeouts.has(toastId)) {
    return;
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId);
    dispatch({
      type: "REMOVE_TOAST",
      toastId: toastId,
    });
  }, TOAST_REMOVE_DELAY);

  toastTimeouts.set(toastId, timeout);
};

/**
 * Manages toast notifications within the application state based on various actions.
 * @example
 * reducerFunction(currentState, addAction)
 * // Returns updated state with the new toast added
 * @param {State} state - Current state of the application containing a list of toasts.
 * @param {Action} action - An action object containing type and possibly a toast payload to update state.
 * @returns {State} Updated state with toasts adjusted according to the action type.
 * @description
 *   - The function supports four actions: "ADD_TOAST", "UPDATE_TOAST", "DISMISS_TOAST", and "REMOVE_TOAST".
 *   - Automatically caps the number of toasts according to a predefined TOAST_LIMIT during adding.
 *   - Dismissing a specific toast or all toasts involves side effects like adding to a removal queue.
 *   - Removing a toast deletes it based on the provided toast ID or clears all if no ID is given.
 */
export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      };

    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t,
        ),
      };

    case "DISMISS_TOAST": {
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
            : t,
        ),
      };
    }
    case "REMOVE_TOAST":
      if (action.toastId === undefined) {
        return {
          ...state,
          toasts: [],
        };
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

type Toast = Omit<ToasterToast, "id">;

/**
 * Creates and manages a toast notification with open, update, and dismiss functionality.
 * @example
 * toast({ message: "Hello, World!", type: "success" })
 * {
 *   id: "toast-1234",
 *   dismiss: [Function],
 *   update: [Function]
 * }
 * @param {Toast} props - Initial properties for the toast.
 * @returns {Object} An object containing the toast id, dismiss, and update methods.
 * @description
 *   - Generates a unique id for each toast.
 *   - Auto-dismisses the toast after a predefined delay.
 *   - Allows dynamic updates to the toast properties via returned methods.
 */
function toast({ ...props }: Toast) {
  const id = genId();

  const update = (props: ToasterToast) =>
    dispatch({
      type: "UPDATE_TOAST",
      toast: { ...props, id },
    });
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id });

  dispatch({
    type: "ADD_TOAST",
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dismiss();
      },
    },
  });
  setTimeout(() => dismiss(), TOAST_REMOVE_DELAY);
  return {
    id: id,
    dismiss,
    update,
  };
}

/**
 * Custom hook for managing toast notifications.
 * @example
 * const { toast, dismiss } = useToast();
 * - Access toast object and dismiss function to manage toast notifications.
 * @param {void} - This hook does not take any arguments.
 * @returns {Object} Returns an object containing toast state and functions to manipulate it.
 * @description
 *   - Registers the state listener at mount and unregisters at unmount.
 *   - Provides toast and dismiss functions to trigger and dismiss toast notifications.
 */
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
  }, [state]);

  return {
    ...state,
    toast,
    dismiss: (toastId?: string) => dispatch({ type: "DISMISS_TOAST", toastId }),
  };
}

export { useToast, toast };
