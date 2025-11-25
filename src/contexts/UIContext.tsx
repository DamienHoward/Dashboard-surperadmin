import { createContext, useContext, useState, type ReactNode } from 'react';

interface UIContextType {
    isAddClientModalOpen: boolean;
    setAddClientModalOpen: (open: boolean) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export function UIProvider({ children }: { children: ReactNode }) {
    const [isAddClientModalOpen, setAddClientModalOpen] = useState(false);

    return (
        <UIContext.Provider value={{ isAddClientModalOpen, setAddClientModalOpen }}>
            {children}
        </UIContext.Provider>
    );
}

export function useUI() {
    const context = useContext(UIContext);
    if (context === undefined) {
        throw new Error('useUI must be used within a UIProvider');
    }
    return context;
}
