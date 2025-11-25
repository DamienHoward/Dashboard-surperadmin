-- Create email_templates table
CREATE TABLE IF NOT EXISTS email_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    variables_description JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;

-- Create Policy: Only Super Admins can view/edit
CREATE POLICY "Super Admins can manage email templates" ON email_templates
    USING (
        EXISTS (SELECT 1 FROM super_admins WHERE id = auth.uid())
    )
    WITH CHECK (
        EXISTS (SELECT 1 FROM super_admins WHERE id = auth.uid())
    );

-- Seed Default Templates
INSERT INTO email_templates (key, name, subject, body, variables_description)
VALUES 
(
    'beta_activation',
    'Activation Beta Testeur',
    '🎉 Bienvenue dans le programme Beta STAFF MEAL !',
    '<!DOCTYPE html>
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
          <p>Cliquez sur le bouton ci-dessous pour créer votre mot de passe et accéder à l''application :</p>
          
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
            <li>Planifiez votre call d''onboarding (30 minutes)</li>
            <li>Invitez votre équipe</li>
            <li>Commencez à utiliser STAFF MEAL !</li>
          </ol>
          
          <p><strong>💪 Ce qu''on attend de vous :</strong></p>
          <ul>
            <li>Utiliser l''app quotidiennement</li>
            <li>Nous faire vos retours (bons et mauvais !)</li>
            <li>Être disponible pour 2-3 calls produit</li>
            <li>Partager votre expérience si succès</li>
          </ul>
          
          <p>Des questions ? Répondez simplement à cet email ou appelez-nous au <strong>01 23 45 67 89</strong>.</p>
          
          <p>Bienvenue dans l''aventure ! 🌟</p>
          
          <p>
            L''équipe STAFF MEAL<br>
            <a href="mailto:beta@staffmeal.com">beta@staffmeal.com</a>
          </p>
        </div>
        
        <div class="footer">
          <p>STAFF MEAL - La solution de gestion d''équipe pour la restauration</p>
          <p>Vous recevez cet email car vous avez été accepté dans notre programme Beta Testeurs.</p>
        </div>
      </div>
    </body>
    </html>',
    '[{"key": "name", "description": "Nom du contact"}, {"key": "restaurant", "description": "Nom du restaurant"}, {"key": "activationLink", "description": "Lien d''activation unique"}, {"key": "duration", "description": "Durée de la période beta en mois"}]'::jsonb
),
(
    'client_activation',
    'Activation Nouveau Client',
    'Bienvenue sur STAFF MEAL - Activez votre compte',
    '<!DOCTYPE html>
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
            
            <p>Si vous avez des questions, n''hésitez pas à contacter notre support.</p>
            
            <p>Cordialement,<br>L''équipe STAFF MEAL</p>
          </div>
          
          <div class="footer">
            <p>STAFF MEAL - La solution de gestion d''équipe pour la restauration</p>
          </div>
        </div>
      </body>
      </html>',
    '[{"key": "name", "description": "Nom du contact"}, {"key": "restaurant", "description": "Nom du restaurant"}, {"key": "activationLink", "description": "Lien d''activation unique"}]'::jsonb
)
ON CONFLICT (key) DO NOTHING;
