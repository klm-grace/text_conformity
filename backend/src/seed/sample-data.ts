/**
 * Sample data for seeding database
 * Scores calculated based on ACTUAL analysis rules:
 * - Base score: 50
 * - Length > 100 chars: +20
 * - Forbidden words (fraude, illégal, faux): -10 each
 * - Min: 0, Max: 100
 *
 * Array is manually shuffled for variety
 * Timestamps are pre-calculated and spread over 30 days
 */

export interface SeedAnalysis {
  text: string;
  score: number;
  createdAt: Date;
}

// Base data without timestamps
const baseData = [
  { text: 'Document avec fraude, illégal et faux identifiés.', score: 20 },
  { text: 'Voici un rapport exhaustif concernant les normes de sécurité et les directives réglementaires applicables dans notre secteur professionnel.', score: 70 },
  { text: 'Rapport concernant les normes de qualité et les directives en vigueur.', score: 50 },
  { text: 'Présentation incluant faux document et fraude identifiée lors de contrôle.', score: 30 },
  { text: 'Ce document présente une analyse complète mais mentionne un cas de fraude et un document illégal identifiés lors de l\'audit précédent.', score: 50 },
  { text: 'Évaluation des exigences réglementaires et des obligations de conformité actuelles.', score: 50 },
  { text: 'Analyse technique complète des protocoles de sécurité et des standards de qualité requis pour notre secteur d\'activité professionnel.', score: 70 },
  { text: 'Fraude illégal faux fraude détectés.', score: 10 },
  { text: 'Cette analyse technique détaille l\'ensemble des procédures et protocoles mis en place pour garantir le respect des obligations réglementaires.', score: 70 },
  { text: 'Document avec cas de fraude et document illégal identifiés.', score: 30 },
  { text: 'Présentation détaillée des procédures de contrôle qualité et des mécanismes de vérification mis en œuvre dans notre organisation actuelle.', score: 70 },
  { text: 'Rapport concernant les normes avec mention de document illégal trouvé.', score: 40 },
  { text: 'Ce document présente une analyse complète mais contient une référence à un cas de fraude détecté dans un contexte similaire externe.', score: 60 },
  { text: 'Illégal faux fraude illégal faux fraude illégal.', score: 0 },
  { text: 'Analyse des protocoles de sécurité et des standards requis pour notre secteur.', score: 50 },
  { text: 'Le présent document constitue une évaluation approfondie des standards de qualité requis pour assurer la conformité de nos opérations.', score: 70 },
  { text: 'Évaluation avec fraude constatée et document illégal découvert récemment.', score: 30 },
  { text: 'Document conforme aux standards établis présentant une analyse des processus qualité de notre organisation et des procédures de vérification.', score: 70 },
  { text: 'Analyse des protocoles incluant un exemple de faux document pour illustration.', score: 40 },
  { text: 'Voici un rapport exhaustif concernant les normes. Attention aux cas de fraude et aux documents faux découverts dans le secteur.', score: 50 },
  { text: 'Rapport fraude illégal faux détectés.', score: 20 },
  { text: 'Nous présentons ici un document complet traitant des exigences de conformité et des meilleures pratiques de notre industrie moderne.', score: 70 },
  { text: 'Document conforme mais attention au cas de fraude identifié récemment.', score: 40 },
  { text: 'Voici un rapport exhaustif concernant les normes de sécurité. Attention, certains documents illégal ont été identifiés lors de l\'audit.', score: 60 },
  { text: 'Analyse incluant document illégal et faux renseignements signalés.', score: 30 },
  { text: 'Ce document présente une analyse complète et détaillée des processus de conformité établis au sein de notre organisation pour garantir la qualité.', score: 70 },
  { text: 'Présentation des procédures de contrôle et des mécanismes de vérification en place.', score: 50 },
  { text: 'Document illégal faux fraude illégal identifiés.', score: 10 },
  { text: 'Rapport détaillé concernant les normes applicables et les directives de conformité en vigueur pour assurer la qualité de nos services.', score: 70 },
  { text: 'Évaluation des exigences avec référence à un cas de fraude externe connu.', score: 40 },
  { text: 'Le présent document constitue une évaluation approfondie. Un exemple de document illégal et de fraude sera présenté à titre d\'illustration.', score: 50 },
  { text: 'Fraude illégal faux fraude illégal faux.', score: 0 },
  { text: 'Évaluation approfondie des exigences réglementaires et des obligations de conformité applicables à notre domaine d\'intervention spécifique.', score: 70 },
  { text: 'Rapport mentionnant fraude détectée et faux documents trouvés.', score: 30 },
  { text: 'Le présent document constitue une évaluation approfondie des standards. Un exemple de faux document sera présenté à titre d\'illustration.', score: 60 },
  { text: 'Évaluation fraude illégal faux constatés.', score: 20 },
  { text: 'Présentation des procédures incluant la détection de document illégal potentiel.', score: 40 },
  { text: 'Cette analyse technique détaille l\'ensemble des procédures. Un cas de fraude sera examiné pour comprendre les risques potentiels.', score: 60 },
  { text: 'Faux fraude illégal faux signalés.', score: 10 },
  { text: 'Nous présentons ici un document complet traitant des exigences. Certains documents illégal seront mentionnés dans les annexes pour référence.', score: 60 },
  { text: 'Analyse fraude document illégal faux signalés.', score: 20 },
  { text: 'Document conforme aux standards établis présentant les processus de notre organisation.', score: 50 },
  { text: 'Contrôle fraude illégal faux découverts.', score: 20 },
  { text: 'Ce document présente une analyse complète mais mentionne des cas de fraude, de documents illégal et de faux renseignements détectés lors de l\'audit.', score: 40 },
  { text: 'Illégal fraude faux illégal constatés.', score: 10 },
  { text: 'Voici un rapport exhaustif concernant les normes. Attention aux problèmes de fraude, documents illégal et faux identifiés dans le secteur récemment.', score: 40 },
];

/**
 * Generate timestamps spread over last 30 days
 */
function generateSampleAnalyses(): SeedAnalysis[] {
  const now = new Date();

  return baseData.map((item, index) => {
    const createdAt = new Date(now);
    // Spread analyses over last 30 days
    const daysAgo = Math.floor((index / baseData.length) * 30);
    const hoursAgo = (index * 7) % 24; // Varied hours

    createdAt.setDate(createdAt.getDate() - daysAgo);
    createdAt.setHours(createdAt.getHours() - hoursAgo);

    return {
      text: item.text,
      score: item.score,
      createdAt,
    };
  });
}

// Export the final array with timestamps
export const sampleAnalyses = generateSampleAnalyses();
