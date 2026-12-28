import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Lamina} from './base';
import {laminas as almacen} from './piezas/almacen';
import {laminas as bingo} from './piezas/bingo';
import {laminas as ceyba} from './piezas/ceyba';
import {laminas as chicle} from './piezas/chicle';
import {laminas as cuaderno} from './piezas/cuaderno';
import {laminas as fantasma} from './piezas/fantasma';
import {laminas as hierro} from './piezas/hierro';
import {laminas as ozzi} from './piezas/ozzi';
import {laminas as puerta} from './piezas/puerta';

// Cada pieza nueva se agrega acá. El nombre es el que usa scripts/feed/render.mjs.
export const PIEZAS: Record<string, Lamina[]> = {almacen, bingo, ceyba, chicle, cuaderno, fantasma, hierro, ozzi, puerta};

export const Feed: React.FC<{pieza: string; lamina: number; total?: number}> = ({pieza, lamina}) => {
  const L = PIEZAS[pieza]?.[lamina];
  if (!L) throw new Error(`No existe la lámina ${lamina} de «${pieza}»`);
  return <AbsoluteFill><L /></AbsoluteFill>;
};
