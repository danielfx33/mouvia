// Valeurs PUBLIQUES seulement (jamais de clé secrète ici).
window.MOUVIA_CONFIG = {
  supabaseUrl: 'https://kfmfbsvvjjlrulgxxmkv.supabase.co',
  supabaseAnonKey: 'sb_publishable_XAfjdkxZW08KMXHmsFcxaA_HFGxzlvH',
  checkoutUrl: 'https://buy.stripe.com/00w8wQa9M5uK2TwcqjbAs0j', // lien de paiement Stripe Mouvia 30 €/mois (plink_1UnfC0LijnD5zFPoeDwZO14i)
  portalUrl: 'https://billing.stripe.com/p/login/dRm7sMbdQ8GW8dQ75ZbAs00', // portail client Stripe (arrêter l'abonnement)
  whopCheckoutUrl: '',
  google: true, // mouviaa.com autorisé dans Supabase > Auth > URL Configuration (17/12)
  ouvert: true
};
