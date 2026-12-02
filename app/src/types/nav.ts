type LoanMode = 'lend' | 'borrow';

export type RootStackParamList = {
  Setup: undefined;
  ToolsList: undefined;
  Loans: { initialTab?: 'active' | 'history' } | undefined;
  People: undefined;
  AddTool: { toolId?: string; loanMode?: LoanMode } | undefined;
  ToolDetail: { toolId: string };
  StartLoan: { mode: LoanMode; toolId?: string };
  EditLoan: { loanId: string };
  LoanDetail: { loanId: string };
  LoanQR: { loanId: string };
  ScanLoan: undefined;
  Settings: undefined;
};
