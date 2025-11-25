import {
    LogOut,
    User,
    Settings,
    CreditCard,
    Plus,
    RotateCw,
    Menu
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { GlobalSearch } from '@/components/GlobalSearch';
import { NotificationsDropdown } from '@/components/NotificationsDropdown';
import { SidebarContent } from './Sidebar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import { useUI } from '@/contexts/UIContext';

export default function TopBar() {
    const { superAdmin, logout } = useAuth();
    const { setAddClientModalOpen } = useUI();

    return (
        <div className="h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 fixed top-0 right-0 left-0 md:left-[280px] z-40 flex items-center justify-between px-4 md:px-6 transition-all duration-300">
            {/* Mobile Menu Trigger */}
            <div className="md:hidden mr-4">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-slate-500">
                            <Menu className="w-6 h-6" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="p-0 w-[280px] bg-slate-950 border-r border-slate-800">
                        <SidebarContent />
                    </SheetContent>
                </Sheet>
            </div>

            {/* Left: Search */}
            <div className="flex-1 max-w-xl">
                <GlobalSearch />
            </div>

            {/* Right: Actions & Profile */}
            <div className="flex items-center space-x-2 md:space-x-4">
                {/* Quick Actions */}
                <div className="hidden md:flex items-center space-x-2 mr-2">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-gray-500">
                                    <RotateCw className="w-4 h-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Rafraîchir les données</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    <Button
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                        onClick={() => setAddClientModalOpen(true)}
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Nouveau Client
                    </Button>
                </div>

                <div className="h-6 w-px bg-gray-200 hidden md:block" />

                {/* Notifications */}
                <NotificationsDropdown />

                {/* Profile Dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                            <Avatar className="h-8 w-8 border border-gray-200">
                                <AvatarImage src={superAdmin?.avatar_url || undefined} alt={superAdmin?.full_name || ''} />
                                <AvatarFallback className="bg-blue-100 text-blue-600 font-medium">
                                    {superAdmin?.full_name?.substring(0, 2).toUpperCase() || 'AD'}
                                </AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                        <DropdownMenuLabel className="font-normal">
                            <div className="flex flex-col space-y-1">
                                <p className="text-sm font-medium leading-none">{superAdmin?.full_name}</p>
                                <p className="text-xs leading-none text-muted-foreground">
                                    {superAdmin?.email}
                                </p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem>
                                <User className="mr-2 h-4 w-4" />
                                <span>Mon Profil</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <CreditCard className="mr-2 h-4 w-4" />
                                <span>Facturation</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Settings className="mr-2 h-4 w-4" />
                                <span>Paramètres</span>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={logout} className="text-red-600 focus:text-red-600">
                            <LogOut className="mr-2 h-4 w-4" />
                            <span>Se déconnecter</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}
