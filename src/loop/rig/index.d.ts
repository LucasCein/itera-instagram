export type LoopAction = {do: string; at: number; [k: string]: any};
export function buildTimeline(actions?: LoopAction[], opts?: {start?: string; pos?: number[]; size?: number; blinks?: number[]; seed?: number}): (t: number, talk?: number) => any;
export function createLoopScene(canvas: HTMLCanvasElement, w: number, h: number, opts?: {pixelRatio?: number; transparent?: boolean; shadow?: number; exposure?: number; who?: 'loop' | 'host'}): {
  render(pose: any, t: number, cam?: number[]): void; dispose(): void;
};
