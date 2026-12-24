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

export type RemovalState = 'sold' | 'loss';

// Returns every sausage that is on the roller right now.
export async function getRollerSausages(): Promise<RollerSausage[]> {
  const response = await fetch('/api/roller');

  if (!response.ok) {
    throw new Error(`Could not load the roller sausages (${response.status})`);
  }

  return response.json();
}

export async function getAvailableRollerSausages(): Promise<
  AvailableSausage[]
> {
  const response = await fetch('/api/available');
  if (!response.ok) {
    throw new Error('Could not load the available');
  }

  return response.json();
}

// Moves a sausage from the roller to the history.
export async function removeSausage(
  sausage: RollerSausage,
  state: RemovalState,
): Promise<void> {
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
