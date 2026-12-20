export async function must(promise) {
  const { data, error } = await promise;
  if (error) throw error;
  return data;
}

export function messageOf(error) {
  if (!error) return 'Something went wrong.';
  return error.message || String(error);
}
