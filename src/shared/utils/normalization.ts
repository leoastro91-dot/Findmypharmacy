export const normalizeZip = (zipCode: string): string => zipCode.trim().slice(0, 5);

export const normalizeText = (value: string): string =>
  value.trim().toLowerCase().replace(/\s+/g, ' ');
