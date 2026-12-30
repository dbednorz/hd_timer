import {
  insertAvailableSausage,
  insertLosses,
  insertRollerSausage,
  isAndroidApp,
  isIosApp,
  moveToHistory,
  selectAvailableSausages,
  selectRollerSausages,
  selectSausageHistory,
} from './device_db.ts'; // Node needs the extension

export interface RollerSausage {
  id: number;
  img: string;
  name: string;
  created_at: number; // Unix time in milliseconds, same as Date.now()
}

export interface AvailableSausage {
  id: number;
  name: string;
  img: string;
}

export const MAX_SAUSAGE_NAME_LENGTH = 20; // of an available sausage, in characters

export const MAX_SAUSAGE_LOSS_AMOUNT = 5; // of sausages written off at once

export type RemovalState = 'sold' | 'loss';

export interface HistorySausage {
  id: number;
  name: string;
  created_at: number | null; // null when the sausage was never on the roller
  deleted_at: number;
  state: RemovalState;
}

// Returns every sausage that is on the roller right now.
export async function getRollerSausages(): Promise<RollerSausage[]> {
  if (isIosApp() || isAndroidApp()) return selectRollerSausages();

  const response = await fetch('/api/roller');

  if (!response.ok) {
    throw new Error(`Could not load the roller sausages (${response.status})`);
  }

  return response.json();
}

export async function getAvailableRollerSausages(): Promise<
  AvailableSausage[]
> {
  if (isIosApp() || isAndroidApp()) return selectAvailableSausages();

  const response = await fetch('/api/available');
  if (!response.ok) {
    throw new Error('Could not load the available');
  }

  return response.json();
}

// Returns every sausage that was sold or lost.
export async function getSausageHistory(): Promise<HistorySausage[]> {
  if (isIosApp() || isAndroidApp()) return selectSausageHistory();

  const response = await fetch('/api/history');

  if (!response.ok) {
    throw new Error(`Could not load the sausage history (${response.status})`);
  }

  return response.json();
}

// Puts an available sausage on the roller and returns it with its new id and start time.
export async function addSausage(
  sausage: AvailableSausage,
): Promise<RollerSausage> {
  if (isIosApp() || isAndroidApp()) return insertRollerSausage(sausage.id);

  const response = await fetch('/api/roller', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: sausage.id }),
  });

  if (!response.ok) {
    throw new Error(
      `Could not add the sausage to the roller (${response.status})`,
    );
  }

  return response.json();
}

// Adds a new sausage to the ones that can be put on the roller. Throws an error if the name is empty or too long.
export async function addAvailableSausage(
  name: string,
  img: string,
): Promise<void> {
  // Also catches null and names with only spaces
  if (!name?.trim()) {
    throw new Error('The name of the sausage is empty');
  }

  if (name.length > MAX_SAUSAGE_NAME_LENGTH) {
    throw new Error(
      `The name of the sausage is longer than ${MAX_SAUSAGE_NAME_LENGTH} characters`,
    );
  }

  if (isIosApp() || isAndroidApp()) return insertAvailableSausage(name, img);

  const response = await fetch('/api/available', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, img }),
  });

  if (!response.ok) {
    throw new Error(`Could not add the available sausage (${response.status})`);
  }
}

// Moves a sausage from the roller to the history.
export async function removeSausage(
  sausage: RollerSausage,
  state: RemovalState,
): Promise<void> {
  if (isIosApp() || isAndroidApp()) return moveToHistory(sausage, state);

  // The history goes first: if a request fails, the sausage stays on the roller instead of getting lost
  const added = await fetch('/api/history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: sausage.name,
      created_at: sausage.created_at,
      deleted_at: Date.now(),
      state,
    }),
  });

  if (!added.ok) {
    throw new Error(
      `Could not save the sausage to the history (${added.status})`,
    );
  }

  const removed = await fetch(`/api/roller/${sausage.id}`, {
    method: 'DELETE',
  });

  if (!removed.ok) {
    throw new Error(
      `Could not remove the sausage from the roller (${removed.status})`,
    );
  }
}

// Saves lost sausages that were never on the roller to the history, one row for each. Either all of them are saved or none.
export async function writeOffLosses(
  name: string,
  amount: number,
): Promise<void> {
  if (
    !Number.isInteger(amount) ||
    amount < 1 ||
    amount > MAX_SAUSAGE_LOSS_AMOUNT
  ) {
    throw new Error(`The amount must be from 1 to ${MAX_SAUSAGE_LOSS_AMOUNT}`);
  }

  if (isIosApp() || isAndroidApp()) return insertLosses(name, amount);

  const response = await fetch('/api/history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name,
      created_at: null,
      deleted_at: Date.now(),
      state: 'loss' satisfies RemovalState,
      amount,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Could not save the losses to the history (${response.status})`,
    );
  }
}
