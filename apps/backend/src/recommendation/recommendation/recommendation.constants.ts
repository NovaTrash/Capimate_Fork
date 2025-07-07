export const RECOMMENDATION_MESSAGES = {
  FIXED_EXPENSES_OK: 'Ihre Fixkosten sind im Rahmen. Achten Sie darauf, dass sie nicht zu hoch werden.',
  FIXED_EXPENSES_TOO_HIGH: 'Ihre Fixkosten sind zu hoch. Überlegen Sie, ob Sie hier Einsparungen vornehmen können.',
  FREE_TIME_EXPENSES_OK: 'Ihre Freizeit-Ausgaben sind im Rahmen. Achten Sie darauf, dass sie nicht zu hoch werden.',
  FREE_TIME_EXPENSES_TOO_HIGH: 'Ihre Freizeit-Ausgaben sind zu hoch. Überlegen Sie, ob Sie hier Einsparungen vornehmen können.',
  INVESTMENTS_OK: 'Ihre Investitionen sind im Rahmen. Achten Sie darauf, dass sie nicht zu hoch werden.',
  INVESTMENTS_TOO_HIGH: 'Ihre Investitionen sind zu hoch. Überlegen Sie, ob Sie hier Einsparungen vornehmen können.',
  NO_INCOME_RECORDED: 'Keine Einnahmen erfasst – bitte fügen Sie Ihre Einnahmen hinzu, um eine Empfehlung zu erhalten.',
};

export const TRANSACTION_CATEGORY_NAMES = {
  FIXED_EXPENSES: ['rent', 'food', 'transportation', 'health', 'insurance'],
  FREE_TIME_EXPENSES: ['entertainment', 'education', 'pets', 'miscellaneous', 'shopping', 'utilities', 'gifts', 'home'],
  INVESTMENTS: ['savings', 'investments'],
  INCOME: ['wages', 'selling'],
};

export const RATIO_THRESHOLDS = {
  FIXED_EXPENSES: 0.5,
  FREE_TIME_EXPENSES: 0.3,
  INVESTMENTS: 0.2,
};
