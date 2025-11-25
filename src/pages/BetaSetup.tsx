import { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

// ============================================
// FORMULAIRE SETUP DÉTAILLÉ - 1ÈRE CONNEXION
// ============================================

export default function BetaSetupForm() {
    const [step, setStep] = useState(1);
    // const navigate = useNavigate();
    const [formData, setFormData] = useState({
        // Informations restaurant détaillées
        restaurant_address: '',
        restaurant_postal_code: '',
        restaurant_city: '',
        restaurant_country: 'France',
        website_url: '',
        social_instagram: '',
        social_facebook: '',

        // Structure équipe
        total_employees: '',
        kitchen_staff: '',
        service_staff: '',
        management_staff: '',

        // Horaires & service
        opening_days: [] as string[],
        service_types: [] as string[], // midi, soir, continu
        seats_count: '',
        average_covers_per_day: '',

        // Objectifs beta
        main_goals: [] as string[], // former_equipe, reduire_turnover, standardiser_process, etc.
        biggest_challenge: '',
        expectations_beta: '',

        // Disponibilité
        preferred_onboarding_date: '',
        preferred_onboarding_time: '',
        availability_feedback: '', // Quand peut-on vous contacter ?
    });

    const handleFinalSubmit = async () => {
        try {
            console.log('Submitting setup data:', formData);
            // TODO: Send data to backend
            // await supabase.from('beta_onboarding').insert({...})

            toast.success('Setup terminé avec succès !');
            // Redirect to dashboard or waiting page
            // navigate('/dashboard'); 
        } catch (error) {
            console.error('Error submitting setup:', error);
            toast.error("Erreur lors de l'enregistrement");
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Progress bar */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                        {[1, 2, 3, 4].map((s) => (
                            <div key={s} className={`flex-1 h-2 rounded-full ${step >= s ? 'bg-blue-600' : 'bg-gray-300'} ${s < 4 ? 'mr-2' : ''}`} />
                        ))}
                    </div>
                    <p className="text-center text-sm text-gray-600">Étape {step}/4</p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl p-8">
                    {step === 1 && <Step1RestaurantDetails formData={formData} setFormData={setFormData} onNext={() => setStep(2)} />}
                    {step === 2 && <Step2TeamStructure formData={formData} setFormData={setFormData} onNext={() => setStep(3)} onBack={() => setStep(1)} />}
                    {step === 3 && <Step3BetaGoals formData={formData} setFormData={setFormData} onNext={() => setStep(4)} onBack={() => setStep(2)} />}
                    {step === 4 && <Step4Onboarding formData={formData} setFormData={setFormData} onSubmit={handleFinalSubmit} onBack={() => setStep(3)} />}
                </div>
            </div>
        </div>
    );
}

// Étape 1 : Détails restaurant
function Step1RestaurantDetails({ formData, setFormData, onNext }: any) {
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold mb-2">📍 Complétez votre profil restaurant</h2>
                <p className="text-gray-600">Ces informations nous aideront à mieux vous accompagner</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2">Adresse complète *</label>
                    <input
                        type="text"
                        required
                        value={formData.restaurant_address}
                        onChange={(e) => setFormData({ ...formData, restaurant_address: e.target.value })}
                        placeholder="12 Rue de la Paix"
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Code postal *</label>
                    <input
                        type="text"
                        required
                        value={formData.restaurant_postal_code}
                        onChange={(e) => setFormData({ ...formData, restaurant_postal_code: e.target.value })}
                        placeholder="75001"
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Ville *</label>
                    <input
                        type="text"
                        required
                        value={formData.restaurant_city}
                        onChange={(e) => setFormData({ ...formData, restaurant_city: e.target.value })}
                        placeholder="Paris"
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Site web</label>
                    <input
                        type="url"
                        value={formData.website_url}
                        onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                        placeholder="https://restaurant.fr"
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Instagram</label>
                    <input
                        type="text"
                        value={formData.social_instagram}
                        onChange={(e) => setFormData({ ...formData, social_instagram: e.target.value })}
                        placeholder="@restaurant"
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Nombre de couverts *</label>
                    <input
                        type="number"
                        required
                        value={formData.seats_count}
                        onChange={(e) => setFormData({ ...formData, seats_count: e.target.value })}
                        placeholder="50"
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Couverts moyens/jour</label>
                    <input
                        type="number"
                        value={formData.average_covers_per_day}
                        onChange={(e) => setFormData({ ...formData, average_covers_per_day: e.target.value })}
                        placeholder="80"
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>
            </div>

            <button
                onClick={onNext}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
            >
                Suivant →
            </button>
        </div>
    );
}

// Étape 2 : Structure équipe
function Step2TeamStructure({ formData, setFormData, onNext, onBack }: any) {
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold mb-2">👥 Structure de votre équipe</h2>
                <p className="text-gray-600">Comprenons la composition de votre équipe</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-2">Total employés *</label>
                    <input
                        type="number"
                        required
                        value={formData.total_employees}
                        onChange={(e) => setFormData({ ...formData, total_employees: e.target.value })}
                        placeholder="12"
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Personnel cuisine</label>
                    <input
                        type="number"
                        value={formData.kitchen_staff}
                        onChange={(e) => setFormData({ ...formData, kitchen_staff: e.target.value })}
                        placeholder="5"
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Personnel salle</label>
                    <input
                        type="number"
                        value={formData.service_staff}
                        onChange={(e) => setFormData({ ...formData, service_staff: e.target.value })}
                        placeholder="5"
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Management</label>
                    <input
                        type="number"
                        value={formData.management_staff}
                        onChange={(e) => setFormData({ ...formData, management_staff: e.target.value })}
                        placeholder="2"
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-2">Jours d'ouverture *</label>
                <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                    {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day) => (
                        <button
                            key={day}
                            type="button"
                            onClick={() => {
                                const days = formData.opening_days.includes(day)
                                    ? formData.opening_days.filter((d: string) => d !== day)
                                    : [...formData.opening_days, day];
                                setFormData({ ...formData, opening_days: days });
                            }}
                            className={`px-4 py-2 rounded-lg font-medium transition ${formData.opening_days.includes(day)
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            {day}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-2">Services *</label>
                <div className="space-y-2">
                    {[
                        { value: 'midi', label: 'Service du midi' },
                        { value: 'soir', label: 'Service du soir' },
                        { value: 'continu', label: 'Service continu' },
                        { value: 'brunch', label: 'Brunch (weekend)' }
                    ].map(({ value, label }) => (
                        <label key={value} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={formData.service_types.includes(value)}
                                onChange={(e) => {
                                    const services = e.target.checked
                                        ? [...formData.service_types, value]
                                        : formData.service_types.filter((s: string) => s !== value);
                                    setFormData({ ...formData, service_types: services });
                                }}
                                className="w-5 h-5"
                            />
                            <span>{label}</span>
                        </label>
                    ))}
                </div>
            </div>

            <div className="flex space-x-3">
                <button onClick={onBack} className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold">
                    ← Retour
                </button>
                <button onClick={onNext} className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold">
                    Suivant →
                </button>
            </div>
        </div>
    );
}

// Étape 3 : Objectifs beta
function Step3BetaGoals({ formData, setFormData, onNext, onBack }: any) {
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold mb-2">🎯 Vos objectifs beta</h2>
                <p className="text-gray-600">Aidez-nous à personnaliser votre accompagnement</p>
            </div>

            <div>
                <label className="block text-sm font-medium mb-3">Qu'espérez-vous accomplir avec STAFF MEAL ? (plusieurs choix) *</label>
                <div className="space-y-2">
                    {[
                        { value: 'former_equipe', label: 'Former mon équipe plus efficacement', icon: '🎓' },
                        { value: 'reduire_turnover', label: 'Réduire le turnover', icon: '🔄' },
                        { value: 'standardiser', label: 'Standardiser nos process', icon: '📋' },
                        { value: 'gagner_temps', label: 'Gagner du temps au quotidien', icon: '⏱️' },
                        { value: 'onboarding', label: 'Améliorer l\'onboarding nouveaux', icon: '👋' },
                        { value: 'qualite', label: 'Maintenir la qualité constante', icon: '⭐' },
                        { value: 'communication', label: 'Améliorer la communication équipe', icon: '💬' },
                    ].map(({ value, label, icon }) => (
                        <label key={value} className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={formData.main_goals.includes(value)}
                                onChange={(e) => {
                                    const goals = e.target.checked
                                        ? [...formData.main_goals, value]
                                        : formData.main_goals.filter((g: string) => g !== value);
                                    setFormData({ ...formData, main_goals: goals });
                                }}
                                className="w-5 h-5"
                            />
                            <span className="text-2xl">{icon}</span>
                            <span className="flex-1">{label}</span>
                        </label>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-2">Quel est votre plus gros défi actuellement ? *</label>
                <textarea
                    required
                    value={formData.biggest_challenge}
                    onChange={(e) => setFormData({ ...formData, biggest_challenge: e.target.value })}
                    placeholder="Ex: Difficulté à former les nouveaux rapidement, process différents selon les cuisiniers..."
                    rows={4}
                    className="w-full px-4 py-3 border rounded-lg"
                />
            </div>

            <div>
                <label className="block text-sm font-medium mb-2">Qu'attendez-vous de ce programme beta ?</label>
                <textarea
                    value={formData.expectations_beta}
                    onChange={(e) => setFormData({ ...formData, expectations_beta: e.target.value })}
                    placeholder="Vos attentes, ce que vous aimeriez tester en priorité..."
                    rows={3}
                    className="w-full px-4 py-3 border rounded-lg"
                />
            </div>

            <div className="flex space-x-3">
                <button onClick={onBack} className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold">
                    ← Retour
                </button>
                <button onClick={onNext} className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold">
                    Suivant →
                </button>
            </div>
        </div>
    );
}

// Étape 4 : Call onboarding
function Step4Onboarding({ formData, setFormData, onSubmit, onBack }: any) {
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold mb-2">📅 Planifions votre onboarding</h2>
                <p className="text-gray-600">Un call de 30 minutes pour bien démarrer ensemble</p>
            </div>

            <div className="bg-blue-50 p-6 rounded-xl">
                <h3 className="font-semibold mb-3">Ce que nous allons faire pendant le call :</h3>
                <ul className="space-y-2 text-sm">
                    <li>✅ Visite guidée de l'app (10 min)</li>
                    <li>✅ Configuration de vos premiers modules (10 min)</li>
                    <li>✅ Questions/réponses (10 min)</li>
                </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-2">Date préférée *</label>
                    <input
                        type="date"
                        required
                        value={formData.preferred_onboarding_date}
                        onChange={(e) => setFormData({ ...formData, preferred_onboarding_date: e.target.value })}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 border rounded-lg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Créneau préféré *</label>
                    <select
                        required
                        value={formData.preferred_onboarding_time}
                        onChange={(e) => setFormData({ ...formData, preferred_onboarding_time: e.target.value })}
                        className="w-full px-4 py-3 border rounded-lg"
                    >
                        <option value="">Sélectionnez...</option>
                        <option value="morning">Matin (9h-12h)</option>
                        <option value="afternoon">Après-midi (14h-17h)</option>
                        <option value="evening">Soir (18h-20h)</option>
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-2">Quand pouvons-nous vous contacter ? *</label>
                <textarea
                    required
                    value={formData.availability_feedback}
                    onChange={(e) => setFormData({ ...formData, availability_feedback: e.target.value })}
                    placeholder="Ex: Disponible tous les matins avant 11h, éviter le weekend..."
                    rows={2}
                    className="w-full px-4 py-3 border rounded-lg"
                />
            </div>

            <div className="bg-green-50 p-6 rounded-xl">
                <h3 className="font-semibold mb-2">🎉 Vous êtes prêt !</h3>
                <p className="text-sm text-gray-700">
                    Après validation, vous recevrez une confirmation par email
                    et pourrez commencer à utiliser STAFF MEAL immédiatement.
                </p>
            </div>

            <div className="flex space-x-3">
                <button onClick={onBack} className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold">
                    ← Retour
                </button>
                <button onClick={onSubmit} className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold">
                    Terminer le setup ✓
                </button>
            </div>
        </div>
    );
}
