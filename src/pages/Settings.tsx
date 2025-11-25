import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useSuperAdmins } from '@/hooks/useSuperAdmins';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Save, Shield, Users, User, LogOut, Mail } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

export default function Settings() {
    const { superAdmin, logout } = useAuth();
    const { admins, loading: adminsLoading } = useSuperAdmins();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Profile State
    const [fullName, setFullName] = useState(superAdmin?.full_name || '');
    const [avatarUrl, setAvatarUrl] = useState(superAdmin?.avatar_url || '');

    // Password State
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            const { error } = await supabase
                .from('super_admins')
                .update({
                    full_name: fullName,
                    avatar_url: avatarUrl
                })
                .eq('id', superAdmin?.id);

            if (error) throw error;
            setMessage({ type: 'success', text: 'Profil mis à jour avec succès' });
        } catch (error) {
            console.error('Error updating profile:', error);
            setMessage({ type: 'error', text: 'Erreur lors de la mise à jour du profil' });
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setMessage({ type: 'error', text: 'Les mots de passe ne correspondent pas' });
            return;
        }
        if (newPassword.length < 6) {
            setMessage({ type: 'error', text: 'Le mot de passe doit contenir au moins 6 caractères' });
            return;
        }

        setLoading(true);
        setMessage(null);

        try {
            const { error } = await supabase.auth.updateUser({ password: newPassword });
            if (error) throw error;
            setMessage({ type: 'success', text: 'Mot de passe mis à jour avec succès' });
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            console.error('Error updating password:', error);
            setMessage({ type: 'error', text: 'Erreur lors de la mise à jour du mot de passe' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Paramètres</h1>
                <p className="text-slate-500">Gérez votre profil et les accès administrateur</p>
            </div>

            <Tabs defaultValue="profile" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="profile" className="gap-2">
                        <User className="h-4 w-4" />
                        Profil
                    </TabsTrigger>
                    <TabsTrigger value="team" className="gap-2">
                        <Users className="h-4 w-4" />
                        Équipe
                    </TabsTrigger>
                    <TabsTrigger value="security" className="gap-2">
                        <Shield className="h-4 w-4" />
                        Sécurité
                    </TabsTrigger>
                    <TabsTrigger value="emails" className="gap-2">
                        <Mail className="h-4 w-4" />
                        Modèles d'emails
                    </TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile">
                    <Card>
                        <CardHeader>
                            <CardTitle>Profil Personnel</CardTitle>
                            <CardDescription>
                                Mettez à jour vos informations personnelles.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
                                <div className="flex items-center gap-4 mb-6">
                                    <Avatar className="h-20 w-20">
                                        <AvatarImage src={avatarUrl} />
                                        <AvatarFallback className="text-lg bg-blue-100 text-blue-700">
                                            {fullName.substring(0, 2).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <Label htmlFor="avatar" className="mb-2 block">URL de l'avatar</Label>
                                        <Input
                                            id="avatar"
                                            value={avatarUrl}
                                            onChange={(e) => setAvatarUrl(e.target.value)}
                                            placeholder="https://..."
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="name">Nom complet</Label>
                                    <Input
                                        id="name"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        value={superAdmin?.email}
                                        disabled
                                        className="bg-slate-50"
                                    />
                                </div>

                                {message && (
                                    <div className={`p-3 rounded-md text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                        {message.text}
                                    </div>
                                )}

                                <Button type="submit" disabled={loading}>
                                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    <Save className="mr-2 h-4 w-4" />
                                    Enregistrer
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Team Tab */}
                <TabsContent value="team">
                    <Card>
                        <CardHeader>
                            <CardTitle>Administrateurs</CardTitle>
                            <CardDescription>
                                Liste des super administrateurs ayant accès à la plateforme.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Administrateur</TableHead>
                                        <TableHead>Rôle</TableHead>
                                        <TableHead>Date d'ajout</TableHead>
                                        <TableHead>Dernière connexion</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {adminsLoading ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-24 text-center">
                                                <Loader2 className="h-6 w-6 animate-spin mx-auto text-blue-600" />
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        admins.map((admin) => (
                                            <TableRow key={admin.id}>
                                                <TableCell className="flex items-center gap-3">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarImage src={admin.avatar_url} />
                                                        <AvatarFallback className="bg-blue-100 text-blue-700 text-xs">
                                                            {admin.full_name.substring(0, 2).toUpperCase()}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <div className="font-medium">{admin.full_name}</div>
                                                        <div className="text-xs text-slate-500">{admin.email}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="capitalize">{admin.role.replace('_', ' ')}</TableCell>
                                                <TableCell>{formatDate(admin.created_at)}</TableCell>
                                                <TableCell>{admin.last_login ? formatDate(admin.last_login) : 'Jamais'}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Security Tab */}
                <TabsContent value="security">
                    <Card>
                        <CardHeader>
                            <CardTitle>Sécurité</CardTitle>
                            <CardDescription>
                                Gérez votre mot de passe et vos sessions.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="max-w-md space-y-4">
                                <h3 className="font-medium">Changer de mot de passe</h3>
                                <form onSubmit={handleUpdatePassword} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="new-password">Nouveau mot de passe</Label>
                                        <Input
                                            id="new-password"
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
                                        <Input
                                            id="confirm-password"
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                        />
                                    </div>

                                    {message && (
                                        <div className={`p-3 rounded-md text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                            {message.text}
                                        </div>
                                    )}

                                    <Button type="submit" disabled={loading}>
                                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Mettre à jour le mot de passe
                                    </Button>
                                </form>
                            </div>

                            <div className="pt-6 border-t">
                                <h3 className="font-medium text-red-600 mb-4">Zone Danger</h3>
                                <Button variant="destructive" onClick={logout}>
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Se déconnecter de toutes les sessions
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
                {/* Email Templates Tab */}
                <TabsContent value="emails">
                    <EmailTemplatesManager />
                </TabsContent>
            </Tabs>
        </div>
    );
}

function EmailTemplatesManager() {
    const [templates, setTemplates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchTemplates();
    }, []);

    async function fetchTemplates() {
        setLoading(true);
        const { data, error } = await supabase
            .from('email_templates')
            .select('*')
            .order('name');

        if (error) {
            console.error('Error fetching templates:', error);
            // toast.error("Erreur lors du chargement des modèles"); // Uncomment if toast is available in this scope
        }

        if (data) setTemplates(data);
        setLoading(false);
    }

    async function handleInitialize() {
        setLoading(true);
        const defaultTemplates = [
            {
                key: 'beta_activation',
                name: 'Activation Beta Testeur',
                subject: '🎉 Bienvenue dans le programme Beta STAFF MEAL !',
                body: `<!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: white; padding: 30px; border: 1px solid #e5e7eb; }
        .cta { background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold; margin: 20px 0; }
        .benefits { background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Bienvenue dans le programme Beta !</h1>
          <p>Vous faites partie des pionniers de STAFF MEAL</p>
        </div>
        
        <div class="content">
          <p>Bonjour <strong>{{name}}</strong>,</p>
          
          <p>Excellente nouvelle ! Votre candidature pour <strong>{{restaurant}}</strong> a été acceptée dans notre programme Beta Testeurs 🚀</p>
          
          <div class="benefits">
            <h3>🎁 Ce que vous obtenez gratuitement pendant {{duration}} mois :</h3>
            <ul>
              <li>✅ Accès à toutes les fonctionnalités premium</li>
              <li>✅ Modules sélectionnés spécialement pour vous</li>
              <li>✅ Vidéos IA illimitées</li>
              <li>✅ Support prioritaire 24/7</li>
              <li>✅ Accompagnement personnalisé</li>
              <li>✅ Influence directe sur le produit</li>
            </ul>
          </div>
          
          <h3>🚀 Activez votre compte maintenant :</h3>
          <p>Cliquez sur le bouton ci-dessous pour créer votre mot de passe et accéder à l'application :</p>
          
          <center>
            <a href="{{activationLink}}" class="cta">
              Activer mon compte →
            </a>
          </center>
          
          <p style="font-size: 14px; color: #6b7280;">
            <strong>Ce lien est valable 7 jours.</strong><br>
            Si le bouton ne fonctionne pas, copiez ce lien : {{activationLink}}
          </p>
          
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
          
          <h3>📅 Prochaines étapes :</h3>
          <ol>
            <li>Activez votre compte (2 minutes)</li>
            <li>Complétez votre profil restaurant (5 minutes)</li>
            <li>Planifiez votre call d'onboarding (30 minutes)</li>
            <li>Invitez votre équipe</li>
            <li>Commencez à utiliser STAFF MEAL !</li>
          </ol>
          
          <p><strong>💪 Ce qu'on attend de vous :</strong></p>
          <ul>
            <li>Utiliser l'app quotidiennement</li>
            <li>Nous faire vos retours (bons et mauvais !)</li>
            <li>Être disponible pour 2-3 calls produit</li>
            <li>Partager votre expérience si succès</li>
          </ul>
          
          <p>Des questions ? Répondez simplement à cet email ou appelez-nous au <strong>01 23 45 67 89</strong>.</p>
          
          <p>Bienvenue dans l'aventure ! 🌟</p>
          
          <p>
            L'équipe STAFF MEAL<br>
            <a href="mailto:beta@staffmeal.com">beta@staffmeal.com</a>
          </p>
        </div>
        
        <div class="footer">
          <p>STAFF MEAL - La solution de gestion d'équipe pour la restauration</p>
          <p>Vous recevez cet email car vous avez été accepté dans notre programme Beta Testeurs.</p>
        </div>
      </div>
    </body>
    </html>`,
                variables_description: [
                    { key: "name", description: "Nom du contact" },
                    { key: "restaurant", description: "Nom du restaurant" },
                    { key: "activationLink", description: "Lien d'activation unique" },
                    { key: "duration", description: "Durée de la période beta en mois" }
                ]
            },
            {
                key: 'client_activation',
                name: 'Activation Nouveau Client',
                subject: 'Bienvenue sur STAFF MEAL - Activez votre compte',
                body: `<!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #3b82f6; color: white; padding: 30px 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: white; padding: 30px; border: 1px solid #e5e7eb; }
          .cta { background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Bienvenue sur STAFF MEAL !</h1>
          </div>
          
          <div class="content">
            <p>Bonjour <strong>{{name}}</strong>,</p>
            
            <p>Votre compte pour le restaurant <strong>{{restaurant}}</strong> a été créé avec succès.</p>
            
            <p>Vous pouvez dès maintenant activer votre compte et définir votre mot de passe en cliquant sur le bouton ci-dessous :</p>
            
            <center>
              <a href="{{activationLink}}" class="cta">
                Activer mon compte
              </a>
            </center>
            
            <p style="font-size: 14px; color: #6b7280; margin-top: 20px;">
              Si le bouton ne fonctionne pas, copiez ce lien : {{activationLink}}
            </p>
            
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
            
            <p>Si vous avez des questions, n'hésitez pas à contacter notre support.</p>
            
            <p>Cordialement,<br>L'équipe STAFF MEAL</p>
          </div>
          
          <div class="footer">
            <p>STAFF MEAL - La solution de gestion d'équipe pour la restauration</p>
          </div>
        </div>
      </body>
      </html>`,
                variables_description: [
                    { key: "name", description: "Nom du contact" },
                    { key: "restaurant", description: "Nom du restaurant" },
                    { key: "activationLink", description: "Lien d'activation unique" }
                ]
            }
        ];

        try {
            const { error } = await supabase
                .from('email_templates')
                .upsert(defaultTemplates, { onConflict: 'key' });

            if (error) throw error;

            await fetchTemplates();
            alert('Modèles initialisés avec succès !');
        } catch (error) {
            console.error('Error initializing templates:', error);
            alert('Erreur lors de l\'initialisation');
        } finally {
            setLoading(false);
        }
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedTemplate) return;

        setSaving(true);
        try {
            const { error } = await supabase
                .from('email_templates')
                .update({
                    subject: selectedTemplate.subject,
                    body: selectedTemplate.body,
                    updated_at: new Date().toISOString()
                })
                .eq('id', selectedTemplate.id);

            if (error) throw error;

            // Update local state
            setTemplates(templates.map(t => t.id === selectedTemplate.id ? selectedTemplate : t));
            alert('Modèle sauvegardé avec succès !');
        } catch (error) {
            console.error('Error saving template:', error);
            alert('Erreur lors de la sauvegarde');
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* List */}
            <Card className="md:col-span-1">
                <CardHeader>
                    <CardTitle>Modèles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    {templates.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-sm text-slate-500 mb-4">Aucun modèle trouvé.</p>
                            <Button onClick={handleInitialize} size="sm" variant="outline">
                                Initialiser les modèles
                            </Button>
                        </div>
                    ) : (
                        templates.map(template => (
                            <div
                                key={template.id}
                                onClick={() => setSelectedTemplate(template)}
                                className={`p-3 rounded-md cursor-pointer border transition-colors ${selectedTemplate?.id === template.id ? 'bg-blue-50 border-blue-200' : 'hover:bg-slate-50'}`}
                            >
                                <div className="font-medium">{template.name}</div>
                                <div className="text-xs text-slate-500 truncate">{template.subject}</div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            {/* Editor */}
            <Card className="md:col-span-2">
                <CardHeader>
                    <CardTitle>{selectedTemplate ? selectedTemplate.name : 'Sélectionnez un modèle'}</CardTitle>
                    {selectedTemplate && (
                        <CardDescription>
                            Variables disponibles : {selectedTemplate.variables_description?.map((v: any) => `{${v.key}}`).join(', ')}
                        </CardDescription>
                    )}
                </CardHeader>
                <CardContent>
                    {selectedTemplate ? (
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="space-y-2">
                                <Label>Sujet</Label>
                                <Input
                                    value={selectedTemplate.subject}
                                    onChange={e => setSelectedTemplate({ ...selectedTemplate, subject: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Contenu HTML</Label>
                                <textarea
                                    className="w-full min-h-[400px] p-3 rounded-md border font-mono text-sm"
                                    value={selectedTemplate.body}
                                    onChange={e => setSelectedTemplate({ ...selectedTemplate, body: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end">
                                <Button type="submit" disabled={saving}>
                                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    <Save className="mr-2 h-4 w-4" />
                                    Enregistrer les modifications
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <div className="h-64 flex items-center justify-center text-slate-400">
                            Sélectionnez un modèle à gauche pour l'éditer
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
