// Email service using Resend
const RESEND_API_KEY = import.meta.env.VITE_RESEND_API_KEY;

const emailService = {
  send: async ({ from, to, subject, html }: { from: string, to: string, subject: string, html: string }) => {
    // Fallback to console log if no API key (dev mode without key)
    if (!RESEND_API_KEY) {
      console.warn('⚠️ VITE_RESEND_API_KEY is missing. Email will be logged to console only.');
      console.log('---------------------------------------------------');
      console.log(`📧 SENDING EMAIL TO: ${to}`);
      console.log(`FROM: ${from}`);
      console.log(`SUBJECT: ${subject}`);
      console.log('CONTENT (HTML preview):', html.substring(0, 100) + '...');
      console.log('---------------------------------------------------');
      return Promise.resolve({ success: true });
    }

    try {
      // Use local proxy to bypass CORS
      const response = await fetch('/api/resend/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${RESEND_API_KEY}`
        },
        body: JSON.stringify({
          from: from,
          to: [to],
          subject: subject,
          html: html
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Resend API Error:', errorData);
        throw new Error(errorData.message || 'Failed to send email');
      }

      const data = await response.json();
      console.log('Email sent successfully:', data);
      return { success: true, id: data.id };
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }
};

import { supabase } from '@/lib/supabase';

// Helper to get template
async function getTemplate(key: string, variables: Record<string, any>, defaultSubject: string, defaultBody: string) {
  try {
    const { data, error } = await supabase
      .from('email_templates')
      .select('subject, body')
      .eq('key', key)
      .single();

    if (error || !data) {
      console.warn(`Template '${key}' not found, using default.`);
      return { subject: defaultSubject, html: replaceVariables(defaultBody, variables) };
    }

    return {
      subject: replaceVariables(data.subject, variables),
      html: replaceVariables(data.body, variables)
    };
  } catch (err) {
    console.error('Error fetching template:', err);
    return { subject: defaultSubject, html: replaceVariables(defaultBody, variables) };
  }
}

function replaceVariables(text: string, variables: Record<string, any>) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) => variables[key] || '');
}

interface BetaActivationEmailParams {
  to: string;
  name: string;
  restaurant: string;
  activationLink: string;
  duration: number;
}

export async function sendBetaActivationEmail(params: BetaActivationEmailParams) {
  const defaultSubject = `🎉 Bienvenue dans le programme Beta STAFF MEAL !`;
  const defaultBody = `
    <!DOCTYPE html>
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
    </html>
  `;

  const { subject, html } = await getTemplate('beta_activation', params, defaultSubject, defaultBody);

  await emailService.send({
    from: 'STAFF MEAL Beta <beta@staffmeal.com>',
    to: params.to,
    subject,
    html
  });
}

interface BetaRejectionEmailParams {
  to: string;
  name: string;
  reason: string;
}

export async function sendBetaRejectionEmail(params: BetaRejectionEmailParams) {
  const defaultSubject = `Mise à jour concernant votre candidature STAFF MEAL`;
  const defaultBody = `
        <p>Bonjour {{name}},</p>
        <p>Nous vous remercions pour votre intérêt pour le programme Beta de STAFF MEAL.</p>
        <p>Malheureusement, nous ne pouvons pas donner suite à votre candidature pour le moment.</p>
        <p>Raison : {{reason}}</p>
        <p>Cordialement,<br>L'équipe STAFF MEAL</p>
    `;

  const { subject, html } = await getTemplate('beta_rejection', params, defaultSubject, defaultBody);

  await emailService.send({
    from: 'STAFF MEAL Beta <beta@staffmeal.com>',
    to: params.to,
    subject,
    html
  });
}

interface ClientActivationEmailParams {
  to: string;
  name: string;
  restaurant: string;
  activationLink: string;
}

export async function sendClientActivationEmail(params: ClientActivationEmailParams) {
  const defaultSubject = `Bienvenue sur STAFF MEAL - Activez votre compte`;
  const defaultBody = `
      <!DOCTYPE html>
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
      </html>
    `;

  const { subject, html } = await getTemplate('client_activation', params, defaultSubject, defaultBody);

  await emailService.send({
    from: 'STAFF MEAL <onboarding@resend.dev>', // Utiliser le domaine de test Resend par défaut pour éviter les blocages
    to: params.to,
    subject,
    html
  });
}
