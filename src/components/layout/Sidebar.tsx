import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    FileText,
    BarChart3,
    Settings,
    Plug,
    LogOut,
    ChefHat,
    Mail
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, badge: 'Live', badgeColor: 'bg-green-500/10 text-green-500' },
    { name: 'Clients', href: '/clients', icon: Users, count: 12 },
    { name: 'Beta Testeurs', href: '/beta', icon: ChefHat, badge: 'New', badgeColor: 'bg-indigo-500/10 text-indigo-500' },
    { name: 'Candidatures', href: '/beta/applications', icon: Mail },
    { name: 'Facturation', href: '/billing', icon: FileText },
    { name: 'Analytics', href: '/analytics', icon: BarChart3, badge: 'Beta', badgeColor: 'bg-blue-500/10 text-blue-500' },
    { name: 'Intégrations', href: '/integrations', icon: Plug },
    { name: 'Paramètres', href: '/settings', icon: Settings },
];

export function SidebarContent() {
    const location = useLocation();
    const { superAdmin, logout } = useAuth();

    return (
        <div className="flex flex-col h-full bg-slate-950 text-white">
            {/* Logo Header */}
            <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950/50 backdrop-blur-xl">
                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                        <ChefHat className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-tight">STAFF MEAL</h1>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Super Admin</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
                <div className="px-3 mb-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Menu Principal</p>
                </div>
                {navigation.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');

                    return (
                        <Link
                            key={item.name}
                            to={item.href}
                            className={cn(
                                'group flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200',
                                isActive
                                    ? 'bg-blue-600/10 text-blue-400 border-l-2 border-blue-500'
                                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white hover:translate-x-1'
                            )}
                        >
                            <div className="flex items-center space-x-3">
                                <Icon className={cn("w-5 h-5", isActive ? "text-blue-400" : "text-slate-500 group-hover:text-white")} />
                                <span>{item.name}</span>
                            </div>
                            {item.badge && (
                                <span className={cn("px-2 py-0.5 rounded text-[10px] font-medium", item.badgeColor)}>
                                    {item.badge}
                                </span>
                            )}
                            {item.count && (
                                <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-medium">
                                    {item.count}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </div>

            {/* User Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/50">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <Avatar className="h-9 w-9 border border-slate-700">
                            <AvatarImage src={superAdmin?.avatar_url || undefined} />
                            <AvatarFallback className="bg-blue-900 text-blue-200">
                                {superAdmin?.full_name?.substring(0, 2).toUpperCase() || 'AD'}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium text-white truncate max-w-[120px]">
                                {superAdmin?.full_name || 'Admin'}
                            </span>
                            <span className="text-xs text-slate-500 truncate max-w-[120px]">
                                {superAdmin?.email}
                            </span>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={logout}
                        className="text-slate-400 hover:text-white hover:bg-slate-800"
                    >
                        <LogOut className="w-4 h-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function Sidebar() {
    return (
        <div className="hidden md:flex w-[280px] flex-col fixed inset-y-0 z-50 border-r border-slate-800">
            <SidebarContent />
        </div>
    );
}
