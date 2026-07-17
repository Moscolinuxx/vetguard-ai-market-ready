export type UserRole = 'Dog Owner' | 'Veterinary Officer' | 'Admin';
export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Emergency';

export type User = {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
};

export type Dog = {
  id: string;
  userId: string;
  name: string;
  breed: string;
  sex: 'Male' | 'Female';
  ageMonths: number;
  weightKg: number;
  vaccinationStatus: 'Up-to-date' | 'Partial' | 'Not Vaccinated';
  dewormingStatus: 'Regular' | 'Irregular' | 'Unknown';
  livingEnvironment: 'Indoor' | 'Outdoor' | 'Mixed';
  notes: string;
  currentRiskStatus: string;
  lastScreeningDate: string;
};

export type ModelInput = {
  Breed: string;
  Sex: 'Male' | 'Female';
  Age_Months: number;
  Weight_kg: number;
  Vaccination_Status: 'Up-to-date' | 'Partial' | 'Not Vaccinated';
  Deworming_Status: 'Regular' | 'Irregular' | 'Unknown';
  Vomiting: 'Yes' | 'No';
  Diarrhea: 'Yes' | 'No';
  Bloody_Stool: 'Yes' | 'No';
  Eye_Discharge: 'Yes' | 'No';
  Weakness: 'Yes' | 'No';
  Fever: 'Yes' | 'No';
  Skin_Lesions: 'Yes' | 'No';
  Hair_Loss: 'Yes' | 'No';
  Excessive_Salivation: 'Yes' | 'No';
  Aggression_Level: 'Low' | 'Moderate' | 'High';
  Mucous_Membrane_State: 'Normal Pink' | 'Pale' | 'Congested' | 'Dry';
  Physical_Condition: 'Healthy' | 'Fair' | 'Weak' | 'Critical';
  General_Appearance: 'Active' | 'Lethargic' | 'Depressed' | 'Aggressive';
  Body_Temperature_C: number;
  Heart_Rate_bpm: number;
  Respiratory_Rate_bpm: number;
  Parasite_Presence: 'Yes' | 'No';
  Tick_Infestation: 'Yes' | 'No';
  Flea_Infestation: 'Yes' | 'No';
  Cardio_Respiratory_Index?: number | null;
};

export type HumanExposure = {
  biteOrScratch: boolean;
  salivaContact: boolean;
  unsafeWasteHandling: boolean;
  vulnerableHousehold: boolean;
  sharedSleepingArea: boolean;
};

export type TopDisease = { disease: string; probability: number };

export type PredictionResult = {
  predictedDisease: string;
  confidence: number;
  riskLevel: RiskLevel;
  riskScore: number;
  humanExposureRisk: RiskLevel;
  topDiseases: TopDisease[];
  recommendation: string;
  explanation: string;
  modelName: string;
  modelAccuracy: number;
  disclaimer: string;
};

export type Screening = {
  id: string;
  userId: string;
  dogId: string;
  dogName: string;
  date: string;
  modelInput: ModelInput;
  humanExposure: HumanExposure;
  observation: string;
  result: PredictionResult;
  status: string;
};

export type Disease = {
  name: string;
  type: string;
  transmission: string;
  signs: string[];
  prevention: string[];
  action: string;
};

export type Reminder = {
  id: string;
  userId: string;
  dogId: string;
  dogName: string;
  title: string;
  frequency: string;
  nextDate: string;
  status: string;
};
