import { useReducer, useRef } from "preact/hooks";

export function useDraft<T>(value: T, onCommit: (value: T) => void) {
  const draft = useRef<{ value: T } | null>(null);
  const isKeyDown = useRef(false);
  const [, rerender] = useReducer((count: number) => count + 1, 0);

  const change = (value: T) => {
    draft.current = { value };
    rerender(undefined);
  };

  const commit = () => {
    isKeyDown.current = false;
    if (draft.current) {
      const { value } = draft.current;
      draft.current = null;
      onCommit(value);
    }
  };

  return {
    current: draft.current ? draft.current.value : value,
    change,
    commitEvents: {
      onChange: () => {
        if (!isKeyDown.current) commit();
      },
      onKeyDown: () => {
        isKeyDown.current = true;
      },
      onKeyUp: commit,
      onBlur: commit,
    },
  };
}
