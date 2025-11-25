import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

interface ProtectedRouteProps {
    children: ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { superAdmin, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Chargement...</p>
                </div>
            </div>
        );
    }

    if (!superAdmin) {
        return null; // Will redirect to login via useAuth
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Sidebar />
            <TopBar />
            <main className="md:ml-[280px] pt-16 transition-all duration-300">
                <div className="p-6">
                    {children}
                </div>
            </main>
        </div>
    );
}
