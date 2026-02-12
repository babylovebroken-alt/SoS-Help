
export interface Contact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  priority: number;
}

export interface LocationState {
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  timestamp: number | null;
}

export interface SOSLog {
  id: string;
  timestamp: string;
  location: string;
  status: 'Sent' | 'Failed' | 'Ongoing';
}

export interface CallLog {
  id: string;
  contactName: string;
  timestamp: number;
  durationSeconds: number;
}

export enum AppTab {
  DASHBOARD = 'dashboard',
  SOS_INTERFACE = 'sos',
  CONTACTS = 'contacts',
  DEVELOPER_DOCS = 'dev_docs',
  COMPLIANCE = 'compliance',
  PRIVACY = 'privacy',
  API_INTEGRATION = 'api_integration'
}
