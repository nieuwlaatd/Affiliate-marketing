import { ShortlistProvider } from '@/lib/shortlist-context';

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return <ShortlistProvider>{children}</ShortlistProvider>;
}
