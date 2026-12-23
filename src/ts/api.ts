export interface RollerSausage {
  id: number;
  img: string;
  name: string;
  created_at: number; // Unix time in milliseconds, same as Date.now()
}

// Returns every sausage that is on the roller right now.
export async function getRollerSausages(): Promise<RollerSausage[]> {
  const response = await fetch('/api/roller');

  if (!response.ok) {
    throw new Error(`Could not load the roller sausages (${response.status})`);
  }

  return response.json();
}
