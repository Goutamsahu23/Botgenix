export const normalizeQuery = (
    query: string
  ) => {
    return query
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/gi, "");
  };