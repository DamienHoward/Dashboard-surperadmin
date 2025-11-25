
import {
    Bell,
    AlertCircle,
    UserPlus,
    XCircle
} from "lucide-react"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"


export function NotificationsDropdown() {
    // Mock notifications for now
    const notifications = [
        {
            id: 1,
            type: "warning",
            title: "Trial expire bientôt",
            message: "Le trial de Pizza Nova expire dans 3 jours",
            time: "Il y a 2h",
            read: false,
        },
        {
            id: 2,
            type: "error",
            title: "Paiement échoué",
            message: "Paiement de 199€ échoué pour Le Comptoir",
            time: "Il y a 5h",
            read: false,
        },
        {
            id: 3,
            type: "success",
            title: "Nouveau client",
            message: "Bistro des Halles a démarré un trial",
            time: "Il y a 1j",
            read: true,
        },
    ]

    const unreadCount = notifications.filter(n => !n.read).length

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5 text-gray-500" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">Notifications</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            Vous avez {unreadCount} notifications non lues
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup className="max-h-[300px] overflow-y-auto">
                    {notifications.map((notification) => (
                        <DropdownMenuItem key={notification.id} className="cursor-pointer flex flex-col items-start p-4 space-y-1">
                            <div className="flex items-center w-full justify-between">
                                <div className="flex items-center space-x-2">
                                    {notification.type === 'warning' && <AlertCircle className="h-4 w-4 text-orange-500" />}
                                    {notification.type === 'error' && <XCircle className="h-4 w-4 text-red-500" />}
                                    {notification.type === 'success' && <UserPlus className="h-4 w-4 text-green-500" />}
                                    <span className={`text-sm font-medium ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                                        {notification.title}
                                    </span>
                                </div>
                                <span className="text-xs text-muted-foreground">{notification.time}</span>
                            </div>
                            <p className="text-xs text-muted-foreground pl-6 line-clamp-2">
                                {notification.message}
                            </p>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="w-full text-center cursor-pointer justify-center text-blue-600 font-medium">
                    Voir toutes les notifications
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
