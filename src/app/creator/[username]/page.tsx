import type { Metadata } from "next";
import { CreatorPage } from "@/components/public/CreatorPage";
import { CREATORS, getCreator } from "@/components/public/creators";

export function generateStaticParams() {
  return Object.keys(CREATORS).map((username) => ({ username }));
}

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const c = getCreator(decodeURIComponent(username));
  return { title: `${c.name} · Creators.app`, description: c.bio };
}

export default async function Page({ params }: Props) {
  const { username } = await params;
  return <CreatorPage creator={getCreator(decodeURIComponent(username))} />;
}
