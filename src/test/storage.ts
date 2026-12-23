import { mockedChrome } from "./setup";

export function installStorage(initial: Record<string, unknown> = {}) {
  const stored = { ...initial };
  mockedChrome.storage.sync.get.mockImplementation(async () => ({ ...stored }));
  mockedChrome.storage.sync.set.mockImplementation(async (items) => {
    Object.assign(stored, items);
  });
  return stored;
}
