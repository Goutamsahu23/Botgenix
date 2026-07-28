export const slugifyOrgName = (name: string) =>
  name.toLowerCase().replace(/\s+/g, "-");
