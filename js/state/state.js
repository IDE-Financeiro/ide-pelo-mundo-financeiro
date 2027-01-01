import { DEFAULT_CATEGORIES, DEFAULT_WALLET_NAMES } from '../config/constants.js';

// Estado Global
export let state = {
  user: null,
  username: '',
  caixaInicial: 0,
  budgets: {},
  adminEmails: [],
  customCategories: [...DEFAULT_CATEGORIES],
  walletNames: { ...DEFAULT_WALLET_NAMES },
  lockedMonths: [],
  auditLogs: [],
  transactions: [],
  currentType: 'Entrada',
  deletingId: null,
  unsubTx: null,
  unsubConfig: null,
  unsubAudit: null
};
