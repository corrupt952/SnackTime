import { mockedChrome } from "./setup";

export function installStorage(initial: object = {}) {
  const stored: Record<string, unknown> = { ...initial };
  mockedChrome.storage.sync.get.mockImplementation(async (keys) =>
    Object.fromEntries(Object.entries(stored).filter(([key]) => [keys].flat().includes(key))),
  );
  mockedChrome.storage.sync.set.mockImplementation(async (items) => {
    Object.assign(stored, items);
  });
  return stored;
}
