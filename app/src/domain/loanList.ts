import type { AppState, Loan } from '../types/models.ts';

export type LoanListEntry = {
  loan: Loan;
  toolName: string;
  counterpartName: string;
  lent: boolean;
};

export function listLoans(state: AppState) {
  const tools = new Map(state.tools.map((tool) => [tool.id, tool.name]));
  const people = new Map(state.people.map((person) => [person.id, person.name]));
  const rows = state.loans.map((loan): LoanListEntry => {
    const lent = loan.ownerId === state.profileId;
    return {
      loan,
      lent,
      toolName: tools.get(loan.toolId) ?? 'Unknown tool',
      counterpartName: people.get(lent ? loan.borrowerId : loan.ownerId) ?? 'Unknown person',
    };
  });
  const outstanding = rows.filter(({ loan }) => !loan.returnedOn).sort((left, right) => {
    const a = left.loan.dueOn;
    const b = right.loan.dueOn;
    if (a === b) return 0;
    if (!a) return 1;
    if (!b) return -1;
    return a.localeCompare(b);
  });
  return {
    lent: outstanding.filter((row) => row.lent),
    borrowed: outstanding.filter((row) => !row.lent),
    history: rows.filter(({ loan }) => loan.returnedOn).sort((left, right) =>
      right.loan.returnedOn!.localeCompare(left.loan.returnedOn!)
    ),
  };
}
