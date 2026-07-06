import { GAME_MODULES } from "@/config/games.config";
import PlayClient from "./PlayClient";

export function generateStaticParams() {
  return GAME_MODULES.map((m) => ({ gameId: m.id }));
}

export default function PlayPage({ params }: { params: { gameId: string } }) {
  return <PlayClient gameId={params.gameId} />;
}
