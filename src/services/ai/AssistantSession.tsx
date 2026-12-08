import { createContext, useContext } from 'react';
import type { LocalFinancialAssistant } from './provider';

export const AssistantContext = createContext<LocalFinancialAssistant | null>(null);
export const useLocalAssistant = () => useContext(AssistantContext);
