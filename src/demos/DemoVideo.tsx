import type { DemoId } from "../content/types";
import dormeaquiPoster from "../videos/dormeaqui.webp";
import dormeaquiVideo from "../videos/dormeaqui.mp4";
import meteoraPoster from "../videos/meteora.webp";
import meteoraVideo from "../videos/meteora.mp4";
import normaflowPoster from "../videos/normaflow.webp";
import normaflowVideo from "../videos/normaflow.mp4";
import { DEMOS } from "./registry";
import { VideoCard, type VideoSource } from "./VideoCard";
import { WindowBar } from "./WindowBar";

const VIDEOS: Record<DemoId, VideoSource> = {
  meteora: { src: meteoraVideo, poster: meteoraPoster, alt: "Meteora em uso: o relógio de 24 horas, as atividades e o histórico da semana" },
  normaflow: { src: normaflowVideo, poster: normaflowPoster, alt: "Página da pesquisa do NormaFlow rolando pelos resultados" },
  dormeaqui: { src: dormeaquiVideo, poster: dormeaquiPoster, alt: "Busca por Campos do Jordão no DormeAqui, com três acomodações encontradas" },
};

/** O projeto em vídeo, para o celular. */
export function DemoVideo({ id }: { id: DemoId }) {
  const { address, href, note } = DEMOS[id];
  return <VideoCard id={id} {...VIDEOS[id]} width={720} height={1090} note={note} bar={<WindowBar address={address} href={href} />} />;
}
