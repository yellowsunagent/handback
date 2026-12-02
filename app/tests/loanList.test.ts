import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listLoans } from '../src/domain/loanList.ts';
import type { AppState, Loan } from '../src/types/models.ts';

test('each outstanding list puts the earliest due day first and undated loans last', () => {
  const state: AppState = {
    version: 2, profileId: 'me', setupComplete: true,
    people: [{ id: 'me', name: 'Me' }, { id: 'pat', name: 'Pat' }, { id: 'alex', name: 'Alex' }],
    tools: [], loans: [],
  };
  const dates = [undefined, '2026-12-10', '2026-11-09', '2026-11-08'];
  for (const side of ['lend', 'borrow']) {
    for (const [index, dueOn] of dates.entries()) {
      const id = `${side}-${index}`;
      const counterpartId = index % 2 === 0 ? 'alex' : 'pat';
      const ownerId = side === 'lend' ? 'me' : counterpartId;
      state.tools.push({ id, name: index % 2 === 0 ? 'Saw' : 'Drill', ownerId, createdAt: '2026-10-01T00:00:00Z' });
      state.loans.push({
        id, toolId: id, ownerId, borrowerId: side === 'lend' ? counterpartId : 'me',
        startedOn: '2026-10-01', dueOn, reminder: false,
      });
    }
  }
  const finished = (id: string, returnedOn: string): Loan => ({ ...state.loans[0], id, returnedOn });
  state.loans.push(finished('older-return', '2026-10-08'), finished('recent-return', '2026-10-12'));
  const originalOrder = state.loans.map(({ id }) => id);

  const { lent, borrowed, history } = listLoans(state);
  assert.deepEqual(lent.map(({ loan }) => loan.id), ['lend-3', 'lend-2', 'lend-1', 'lend-0']);
  assert.deepEqual(borrowed.map(({ loan }) => loan.id), ['borrow-3', 'borrow-2', 'borrow-1', 'borrow-0']);
  assert.deepEqual(history.map(({ loan }) => loan.id), ['recent-return', 'older-return']);
  for (const rows of [lent, borrowed]) {
    assert.deepEqual(rows.slice(0, 2).map(({ toolName, counterpartName }) => [toolName, counterpartName]), [
      ['Drill', 'Pat'], ['Saw', 'Alex'],
    ]);
  }
  assert.deepEqual(state.loans.map(({ id }) => id), originalOrder);
});
