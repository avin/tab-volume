import { useEffect, useState } from "preact/hooks";

export function useKeyboardNavigation(): boolean {
  const [isKeyboardNavigating, setKeyboardNavigating] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Tab") {
        setKeyboardNavigating(true);
      }
    }

    function onPointerDown() {
      setKeyboardNavigating(false);
    }

    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, []);

  return isKeyboardNavigating;
}
