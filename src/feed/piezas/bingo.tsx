// «Bingo de mostrador» · humor · foto 3D cenital (scripts/feed/bingo.py). El texto está impreso en el cartón.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {Lamina} from '../base';

export const laminas: Lamina[] = [() => <Img src={staticFile('estudio/feed/bingo-3d.png')} style={{width: 1080, height: 1350}} />];
