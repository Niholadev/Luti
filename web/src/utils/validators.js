export function validateDemoInput(rawValue, mode) {
  const value = rawValue.trim();

  if (!value) {
    return {
      valid: false,
      error:
        mode === "tasks"
          ? "Please enter a task title before adding it."
          : mode === "memory"
            ? "Please enter something for Luti to remember."
            : "Please type a short message first."
    };
  }

  if (value.length < 2) {
    return {
      valid: false,
      error: "Please enter at least 2 characters."
    };
  }

  const maxLength = mode === "chat" ? 280 : 140;
  if (value.length > maxLength) {
    return {
      valid: false,
      error: `Keep this under ${maxLength} characters (currently ${value.length}).`
    };
  }

  return { valid: true, value, error: "" };
}
