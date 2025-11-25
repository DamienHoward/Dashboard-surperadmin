import * as React from "react"
import {
    Calculator,
    Settings,

    Users,
    PlusCircle,
    BarChart3,
    CreditCard
} from "lucide-react"

import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from "@/components/ui/command"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"

export function GlobalSearch() {
    const [open, setOpen] = React.useState(false)
    const navigate = useNavigate()

    React.useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                setOpen((open) => !open)
            }
        }

        document.addEventListener("keydown", down)
        return () => document.removeEventListener("keydown", down)
    }, [])

    const runCommand = React.useCallback((command: () => unknown) => {
        setOpen(false)
        command()
    }, [])

    return (
        <>
            <Button
                variant="outline"
                className="relative h-9 w-full justify-start rounded-[0.5rem] bg-background text-sm font-normal text-muted-foreground shadow-none sm:pr-12 md:w-40 lg:w-64"
                onClick={() => setOpen(true)}
            >
                <span className="hidden lg:inline-flex">Rechercher...</span>
                <span className="inline-flex lg:hidden">Rechercher...</span>
                <kbd className="pointer-events-none absolute right-[0.3rem] top-[0.3rem] hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
                    <span className="text-xs">⌘</span>K
                </kbd>
            </Button>
            <CommandDialog open={open} onOpenChange={setOpen}>
                <CommandInput placeholder="Rechercher un client, une facture..." />
                <CommandList>
                    <CommandEmpty>Aucun résultat trouvé.</CommandEmpty>
                    <CommandGroup heading="Actions Rapides">
                        <CommandItem
                            onSelect={() => runCommand(() => navigate("/clients/new"))}
                        >
                            <PlusCircle className="mr-2 h-4 w-4" />
                            <span>Nouveau Client</span>
                        </CommandItem>
                        <CommandItem
                            onSelect={() => runCommand(() => navigate("/analytics"))}
                        >
                            <BarChart3 className="mr-2 h-4 w-4" />
                            <span>Voir Analytics</span>
                        </CommandItem>
                    </CommandGroup>
                    <CommandSeparator />
                    <CommandGroup heading="Clients Récents">
                        <CommandItem
                            onSelect={() => runCommand(() => navigate("/clients/pizza-nova"))}
                        >
                            <Users className="mr-2 h-4 w-4" />
                            <span>Pizza Nova</span>
                            <CommandShortcut>Trial</CommandShortcut>
                        </CommandItem>
                        <CommandItem
                            onSelect={() => runCommand(() => navigate("/clients/le-comptoir"))}
                        >
                            <Users className="mr-2 h-4 w-4" />
                            <span>Le Comptoir</span>
                            <CommandShortcut>Pro</CommandShortcut>
                        </CommandItem>
                    </CommandGroup>
                    <CommandSeparator />
                    <CommandGroup heading="Navigation">
                        <CommandItem onSelect={() => runCommand(() => navigate("/dashboard"))}>
                            <Calculator className="mr-2 h-4 w-4" />
                            <span>Dashboard</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => navigate("/billing"))}>
                            <CreditCard className="mr-2 h-4 w-4" />
                            <span>Facturation</span>
                        </CommandItem>
                        <CommandItem onSelect={() => runCommand(() => navigate("/settings"))}>
                            <Settings className="mr-2 h-4 w-4" />
                            <span>Paramètres</span>
                        </CommandItem>
                    </CommandGroup>
                </CommandList>
            </CommandDialog>
        </>
    )
}
