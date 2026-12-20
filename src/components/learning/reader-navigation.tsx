import { createContext, useState, type ReactNode } from 'react';

export const ReaderNavigation = createContext<{
  hidden: boolean;
  setHidden: (hidden: boolean) => void;
}>({
  hidden: false,
  setHidden: () => {},
});

export function ReaderNavigationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [hidden, setHidden] = useState(false);
  return (
    <ReaderNavigation.Provider value={{ hidden, setHidden }}>
      {children}
    </ReaderNavigation.Provider>
  );
}
