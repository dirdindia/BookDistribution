/**
 * Centralized Constants for ISKCON 5-Tier Hierarchy & Book System
 */

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',         // Level 0: Apex / National Directorate
  TEMPLE_ADMIN: 'TEMPLE_ADMIN',       // Level 1: Temple Super Master Admin
  CATEGORY_ADMIN: 'CATEGORY_ADMIN',   // Level 2: Category Master Admin (BACE / IYF)
  CENTER_INCHARGE: 'CENTER_INCHARGE', // Level 3: Center Incharge
  DEVOTEE: 'DEVOTEE'                  // Level 4: Frontline Sankirtan Warrior
};

export const ROLE_LEVELS = {
  SUPER_ADMIN: 0,
  TEMPLE_ADMIN: 1,
  CATEGORY_ADMIN: 2,
  CENTER_INCHARGE: 3,
  DEVOTEE: 4
};

export const BOOK_TYPES = [
  'BG Hindi',
  'BG English',
  'BG Regional',
  'Krishna Book',
  'Srimad Bhagavatam Set',
  'Caitanya Caritamrita Set',
  'Other Books'
];

export const DISTRIBUTION_SPOTS = [
  'Street Sankirtan (Metro Station / Market)',
  'Table Stall (College Campus / Temple Gate)',
  'Corporate / Tech Park Preaching',
  'Door-to-Door / Neighborhood',
  'Friends & Family Circle',
  'Online / Social Media Sponsorship'
];

export const LEAD_STATUS = [
  'Follow-up Scheduled',
  'Interested (Will Buy)',
  'Gita Circle Invited',
  'Converted (Bought Book)'
];
