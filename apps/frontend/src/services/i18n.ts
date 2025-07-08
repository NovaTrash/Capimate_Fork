import { createI18n } from 'vue-i18n';

const messages = {
  de: {
    types: {
      wages: 'Lohn',
      savings: 'Sparen',
      investments: 'Investitionen',
      selling: 'Verkauf',
      home: 'Haus & Garten',
      pets: 'Haustiere',
      miscellaneous: 'Sonstiges',
      shopping: 'Einkaufen',
      food: 'Essen',
      rent: 'Miete',
      utilities: 'Nebenkosten',
      transportation: 'Transport',
      health: 'Gesundheit',
      entertainment: 'Unterhaltung',
      education: 'Bildung',
      insurance: 'Versicherung',
      gifts: 'Geschenke',
      available_amount: 'Verfügbarer Betrag',
      difference_to_goal: 'Differenz zum Sparziel',
    },
  },
  en: {
    types: {
      wages: 'Wages',
      savings: 'Savings',
      investments: 'Investments',
      selling: 'Selling',
      home: 'Home & Garden',
      pets: 'Pets',
      miscellaneous: 'Miscellaneous',
      shopping: 'Shopping',
      food: 'Food',
      rent: 'Rent',
      utilities: 'Utilities',
      transportation: 'Transportation',
      health: 'Health',
      entertainment: 'Entertainment',
      education: 'Education',
      insurance: 'Insurance',
      gifts: 'Gifts',
      available_amount: 'Available Amount',
      difference_to_goal: 'Difference to Goal',
    },
  },
};

const i18n = createI18n({
  locale: 'de',
  fallbackLocale: 'en',
  messages,
});

export default i18n;
