export type SyncMode = 'async' | 'sync' | 'iso';

export interface SyncSummary {
  overheadPct: number;
  totalBits: number;
  timeMs: number;
  extraBits: number;
}

export const SYNC_META: Record<
  SyncMode,
  { label: string; short: string; tagline: string; description: string }
> = {
  async: {
    label: 'Asíncrona',
    short: 'ASÍNCRONA',
    tagline: 'Inicio y parada por carácter',
    description:
      'Cada carácter viaja en su propia trama, delimitada por un bit de inicio y uno o más bits de parada. El receptor se rearma con cada inicio, por lo que no necesita compartir un reloj con el transmisor.',
  },
  sync: {
    label: 'Síncrona',
    short: 'SÍNCRONA',
    tagline: 'Preámbulo y bloques continuos',
    description:
      'Un preámbulo inicial permite al receptor recuperar el reloj y alinearse. Después, los datos fluyen en bloques continuos sin bits de inicio/parada por carácter.',
  },
  iso: {
    label: 'Isócrona',
    short: 'ISÓCRONA',
    tagline: 'Intervalos regulares garantizados',
    description:
      'Los paquetes se envían en instantes separados por un intervalo fijo. La regularidad temporal es la característica principal, por encima de la estructura de trama.',
  },
};
