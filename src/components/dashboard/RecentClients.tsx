import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const recentClients = [
    {
        id: "1",
        name: "Pizza Nova",
        email: "contact@pizzanova.fr",
        plan: "Trial",
        mrr: 0,
        status: "active",
        users: 3,
        maxUsers: 5,
        date: "Il y a 2h",
        avatar: "/avatars/01.png",
        initials: "PN",
    },
    {
        id: "2",
        name: "Le Comptoir",
        email: "manager@lecomptoir.com",
        plan: "Pro",
        mrr: 199,
        status: "active",
        users: 12,
        maxUsers: 20,
        date: "Il y a 5h",
        avatar: "/avatars/02.png",
        initials: "LC",
    },
    {
        id: "3",
        name: "Sushi Shop Paris 11",
        email: "paris11@sushishop.fr",
        plan: "Enterprise",
        mrr: 450,
        status: "active",
        users: 45,
        maxUsers: 100,
        date: "Il y a 1j",
        avatar: "/avatars/03.png",
        initials: "SS",
    },
    {
        id: "4",
        name: "Burger King Lyon",
        email: "bk-lyon@burgerking.fr",
        plan: "Starter",
        mrr: 49,
        status: "pending",
        users: 1,
        maxUsers: 5,
        date: "Il y a 2j",
        avatar: "/avatars/04.png",
        initials: "BK",
    },
    {
        id: "5",
        name: "La Table de Jo",
        email: "jo@latable.fr",
        plan: "Pro",
        mrr: 199,
        status: "churned",
        users: 8,
        maxUsers: 20,
        date: "Il y a 3j",
        avatar: "/avatars/05.png",
        initials: "TJ",
    },
];

export function RecentClients() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight">Clients Récents</h2>
                    <p className="text-sm text-muted-foreground">
                        Dernières inscriptions et activités
                    </p>
                </div>
                <Button variant="outline" size="sm">
                    Voir tout
                </Button>
            </div>
            <div className="rounded-md border bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[250px]">Restaurant</TableHead>
                            <TableHead>Plan</TableHead>
                            <TableHead>MRR</TableHead>
                            <TableHead>Utilisateurs</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead className="text-right">Date</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {recentClients.map((client) => (
                            <TableRow key={client.id} className="hover:bg-muted/50">
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-9 w-9 border">
                                            <AvatarImage src={client.avatar} alt={client.name} />
                                            <AvatarFallback className="bg-blue-100 text-blue-700 font-medium">
                                                {client.initials}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex flex-col">
                                            <span className="font-medium text-sm">{client.name}</span>
                                            <span className="text-xs text-muted-foreground">{client.email}</span>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={
                                        client.plan === 'Enterprise' ? 'border-purple-200 bg-purple-50 text-purple-700' :
                                            client.plan === 'Pro' ? 'border-blue-200 bg-blue-50 text-blue-700' :
                                                client.plan === 'Trial' ? 'border-orange-200 bg-orange-50 text-orange-700' :
                                                    'border-gray-200 bg-gray-50 text-gray-700'
                                    }>
                                        {client.plan}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="font-medium text-sm">
                                        {client.mrr}€
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col gap-1 w-[100px]">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>{client.users}/{client.maxUsers}</span>
                                            <span>{Math.round((client.users / client.maxUsers) * 100)}%</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-blue-600 rounded-full"
                                                style={{ width: `${(client.users / client.maxUsers) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge className={
                                        client.status === 'active' ? 'bg-green-500 hover:bg-green-600' :
                                            client.status === 'pending' ? 'bg-yellow-500 hover:bg-yellow-600' :
                                                'bg-red-500 hover:bg-red-600'
                                    }>
                                        {client.status === 'active' ? 'Actif' :
                                            client.status === 'pending' ? 'En attente' : 'Churned'}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right text-sm text-muted-foreground">
                                    {client.date}
                                </TableCell>
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem>Voir détails</DropdownMenuItem>
                                            <DropdownMenuItem>Modifier abonnement</DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem className="text-red-600">Suspendre compte</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
