import { createContext, useContext, useState, type ReactNode } from "react";

export interface RegistrationData {
  name: string;
  phone: string;
  email: string;
  company: string;
  position: string;
  marketplace: string;
  revenue: string;
  country: string;
}

export interface CompanyProfileData {
  brand: string;
  categories: string[];
  marketplaces: string[];
  skuRange: string;
  teamRange: string;
  warehouse: string;
  channels: string[];
  goal: string;
}

interface AppDataContextValue {
  registration: RegistrationData;
  setRegistration: (v: Partial<RegistrationData>) => void;
  companyProfile: CompanyProfileData;
  setCompanyProfile: (v: Partial<CompanyProfileData>) => void;
  answers: Record<string, string[]>;
  setAnswer: (questionId: string, value: string[]) => void;
}

const emptyRegistration: RegistrationData = {
  name: "", phone: "", email: "", company: "", position: "", marketplace: "", revenue: "", country: "",
};
const emptyCompanyProfile: CompanyProfileData = {
  brand: "", categories: [], marketplaces: [], skuRange: "", teamRange: "", warehouse: "", channels: [], goal: "",
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [registration, setRegistrationState] = useState<RegistrationData>(emptyRegistration);
  const [companyProfile, setCompanyProfileState] = useState<CompanyProfileData>(emptyCompanyProfile);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});

  const setRegistration = (v: Partial<RegistrationData>) =>
    setRegistrationState((prev) => ({ ...prev, ...v }));
  const setCompanyProfile = (v: Partial<CompanyProfileData>) =>
    setCompanyProfileState((prev) => ({ ...prev, ...v }));
  const setAnswer = (questionId: string, value: string[]) =>
    setAnswers((prev) => ({ ...prev, [questionId]: value }));

  return (
    <AppDataContext.Provider
      value={{ registration, setRegistration, companyProfile, setCompanyProfile, answers, setAnswer }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used inside AppDataProvider");
  return ctx;
}
