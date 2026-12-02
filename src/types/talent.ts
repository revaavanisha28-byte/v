export type TalentStatus =
  | 'Menunggu Konfirmasi'
  | 'Brief Terkirim'
  | 'Draf Siap'
  | 'Selesai';

export type TalentRole =
  | 'Pembicara'
  | 'Narasumber'
  | 'MC'
  | 'Moderator'
  | 'Panelis';

export type PublicationStatus =
  | 'Belum Tayang'
  | 'Proses Edit'
  | 'Sudah Tayang';

export interface PublicationLink {
  id: string;
  label: string;
  url: string;
}

export interface TalentItem {
  id: string;
  name: string;
  role: TalentRole;
  affiliation: string;
  status: TalentStatus;
  needsFollowUp: boolean;
  followUpNote: string;
  sessionTitle: string;
  sessionDate: string; // YYYY-MM-DD
  sessionTime: string; // e.g. "09.00 – 10.15 WIB"
  location: string;
  loName: string;
  briefPoints: string[];
  technicalNeeds: string;
  publicationStatus: PublicationStatus;
  publicationNote: string;
  publicationLinks: PublicationLink[];
  updatedAt: string;
}

export type AppScreen = 'talent' | 'brief' | 'publikasi';
export type ModalSection = 'umum' | 'brief' | 'publikasi';

export const TALENT_STATUSES: TalentStatus[] = [
  'Menunggu Konfirmasi',
  'Brief Terkirim',
  'Draf Siap',
  'Selesai',
];

export const TALENT_ROLES: TalentRole[] = [
  'Pembicara',
  'Narasumber',
  'MC',
  'Moderator',
  'Panelis',
];

export const PUBLICATION_STATUSES: PublicationStatus[] = [
  'Belum Tayang',
  'Proses Edit',
  'Sudah Tayang',
];
