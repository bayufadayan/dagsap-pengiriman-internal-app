export default function applyZodErrors(error, setError) {
  error.issues.forEach((issue) => {
    const fieldName = issue.path?.[0];

    if (!fieldName) return;

    setError(fieldName, {
      type: "manual",
      message: issue.message,
    });
  });
}
