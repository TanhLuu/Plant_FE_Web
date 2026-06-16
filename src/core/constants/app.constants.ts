export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || 'PlantCare',
  description: 'Plant Care Management System',
  version: '1.0.0',
} as const;

export const UI_CONSTANTS = {
  maxContentWidth: '1280px',
  sidebarWidth: '280px',
  collapsedSidebarWidth: '80px',
} as const;

export const DATE_FORMAT = {
  default: 'yyyy-MM-dd',
  display: 'dd/MM/yyyy',
  displayWithTime: 'dd/MM/yyyy HH:mm',
  iso: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
} as const;
