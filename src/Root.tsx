import {Composition, Still} from 'remotion';
import {Reel, ReelProps, reelDuration} from './Reel';
import {Post, PostProps} from './Post';
import sample from '../content/sample.json';
import {CopyPasteAd, COPY_PASTE_DURATION} from './campaign/CopyPasteAd';
import {ReelPro, ReelProProps, reelProDuration} from './pro/ReelPro';
import {LoopPreview, LOOP_PREVIEW_ACTIONS} from './loop/LoopPreview';
import {Equilibrio, EQ_FPS, EQ_DUR} from './estudio/equilibrio/Equilibrio';
import {TallerAna, ANA_FPS, ANA_DUR} from './estudio/ana/TallerAna';
import {Tres, TRES_FPS, TRES_DUR} from './estudio/tres/Tres';
import {Regalo, REG_FPS, REG_DUR} from './estudio/regalo/Regalo';
import {Festiva} from './historias/Festiva';
import {FestivaCollage} from './historias/FestivaCollage';
import {Historia} from './historias/Historia';
import {Portada} from './portada/Portada';
import {Cuarta, CUA_DUR} from './estudio/cuarta/Cuarta';
import {Carrito, CARRITO_DUR} from './estudio/carrito/Carrito';
import {Bruno, BRUNO_DUR} from './estudio/bruno/Bruno';
import {Novedades, NOVEDADES_DUR} from './estudio/novedades/Novedades';
import {Ultima, ULTIMA_DUR} from './estudio/ultima/Ultima';
import {Obra, OBRA_DUR} from './estudio/obra/Obra';
import {Pagina, PAGINA_DUR} from './estudio/pagina/Pagina';
import {Direccion, Direccion2, DIRECCION_DUR, DIRECCION2_DUR} from './estudio/direccion/Direccion';
import {Diccionario, DICCIONARIO_DUR} from './estudio/diccionario/Diccionario';
import {Pesado, PESADO_DUR} from './estudio/pesado/Pesado';
import {Luz, LUZ_DUR} from './estudio/luz/Luz';
import {Zapatos, ZAPATOS_DUR} from './estudio/zapatos/Zapatos';
import {Plato, PLATO_DUR} from './estudio/plato/Plato';
import {Cuaderno, CUADERNO_DUR} from './estudio/cuaderno/Cuaderno';
import {Palitos, PALITOS_DUR} from './estudio/palitos/Palitos';
import {Cemento, CEMENTO_DUR} from './estudio/cemento/Cemento';
import {Raul, RAUL_DUR} from './estudio/raul/Raul';
import {PARADA_DUR, Parada} from './estudio/parada/Parada';
import {TINTA_DUR, Tinta} from './estudio/tinta/Tinta';
import {NICO_DUR, Nico} from './estudio/nico/Nico';
import {PRESUPUESTO_DUR, Presupuesto} from './estudio/presupuesto/Presupuesto';
import {PREGUNTAS_DUR, Preguntas} from './estudio/preguntas/Preguntas';
import {TORRE_DUR, Torre} from './estudio/torre/Torre';
import {QR_DUR, Qr} from './estudio/qr/Qr';
import {CAJON_DUR, Cajon} from './estudio/cajon/Cajon';
import {CARTA_DUR, Carta} from './estudio/carta/Carta';
import {TURNO_DUR, Turno} from './estudio/turno/Turno';
import {TRAJE_DUR, Traje} from './estudio/traje/Traje';
import {HOTEL_DUR, Hotel} from './estudio/hotel/Hotel';
import {PLANILLA_DUR, Planilla} from './estudio/planilla/Planilla';
import {INMO_DUR, Inmobiliaria} from './estudio/inmobiliaria/Inmobiliaria';
import {Zappos, ZAPPOS_DUR} from './estudio/zappos/Zappos';
import {Migracion, MIGRACION_DUR} from './estudio/migracion/Migracion';
import {Pagar, PAGAR_DUR} from './estudio/pagar/Pagar';
import {Mesa, MESA_DUR} from './estudio/mesa/Mesa';
import {Ticket, TICKET_DUR} from './estudio/ticket/Ticket';
import {Palabra, PAL_DUR} from './estudio/palabra/Palabra';
import {Estacion, EST_DUR} from './estudio/estacion/Estacion';
import {ImpWeb, ImpPliego} from './estudio/imprenta/Texturas';
import {Imprenta, IMP_FPS, IMP_DUR} from './estudio/imprenta/Imprenta';
import {Madrugada, MAD_FPS, MAD_DUR} from './estudio/madrugada/Madrugada';
import {MadPantalla, MadFactura, MadEtiqueta, MadRotulo, MadReloj, MadPizarra, MadLed, MadPantallaSeq} from './estudio/madrugada/Texturas';
import {Decidis, DEC_FPS, DEC_DUR} from './estudio/decidis/Decidis';
import {Manos, MANOS_FPS, MANOS_DUR} from './estudio/manos/Manos';
import {PantallaManos, PM_W, PM_H, PM_FPS, PM_DUR} from './estudio/manos/PantallaManos';
import {PruebaEstudioIA, PRUEBA_IA_DURACION} from './ia/PruebaEstudioIA';
import {Maquina, MAQUINA_DURATION} from './maquina/Maquina';
import {EstiloMuestra} from './estilos/Estilos';
import {Tipografico, TIPO_DURATION} from './tipo/Tipografico';
import {HojaBeto} from './personajes/HojaBeto';
import {Corto, CORTO_DURATION} from './beto/Corto';
import {ObjetoCollage} from './collage/Objetos';
import {Collage, COLLAGE_DURATION} from './collage/Collage';
import {Conjunto, CONJUNTO_DURATION} from './conjunto/Conjunto';
import {Medida, MEDIDA_DURATION, MEDIDA_FPS} from './medida/Medida';
import {Evoluciono, EVO_DURATION, EVO_FPS} from './evoluciono/Evoluciono';
import {UnaVez, UNAVEZ_DURATION, UNAVEZ_FPS} from './estudio/UnaVez';
import {Vidriera, VIDRIERA_DURATION, VIDRIERA_FPS} from './estudio/Vidriera';
import {Nudo, NUDO_DURATION, NUDO_FPS} from './estudio/Nudo';
import {Pantalla, PANTALLA_W, PANTALLA_H} from './estudio/vidriera2/Pantalla';
import {TableroDemo} from './estudio/lib/demo/TableroDemo';
import {VidrieraV2, V2_DURATION, V2_FPS} from './estudio/vidriera2/VidrieraV2';

const samplePost: PostProps = {
  kicker: 'Automatización',
  title: '3 tareas que tu negocio |ya no debería hacer a mano',
  points: ['Cargar pedidos en planillas', 'Actualizar el stock', 'Mandar facturas por mail'],
  footer: 'iteraconsultora.com.ar',
};

export const Root = () => (
  <>
    <Composition
      id="Reel"
      component={Reel}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={reelDuration(sample as ReelProps)}
      defaultProps={sample as ReelProps}
      calculateMetadata={({props}) => ({durationInFrames: reelDuration(props)})}
    />
    <Composition
      id="ReelPro"
      component={ReelPro}
      width={1080}
      height={1920}
      fps={60}
      durationInFrames={reelProDuration(sample as unknown as ReelProProps)}
      defaultProps={sample as unknown as ReelProProps}
      calculateMetadata={({props}) => ({durationInFrames: reelProDuration(props)})}
    />
    <Composition
      id="CampanaCopiarPegar"
      component={CopyPasteAd}
      width={1080}
      height={1920}
      fps={60}
      durationInFrames={COPY_PASTE_DURATION}
      defaultProps={{showSafeZone: false, withAudio: true}}
    />
    <Composition id="LoopPreview" component={LoopPreview} width={1080} height={1920} fps={60} durationInFrames={60 * 19}
      defaultProps={{actions: LOOP_PREVIEW_ACTIONS, dark: false}} />
    <Composition id="Equilibrio" component={Equilibrio} width={1080} height={1920} fps={EQ_FPS} durationInFrames={EQ_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Ana" component={TallerAna} width={1080} height={1920} fps={ANA_FPS} durationInFrames={ANA_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Tres" component={Tres} width={1080} height={1920} fps={TRES_FPS} durationInFrames={TRES_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Madrugada" component={Madrugada} width={1080} height={1920} fps={MAD_FPS} durationInFrames={MAD_DUR} defaultProps={{withAudio: true}} />
    <Composition id="MadPantalla" component={MadPantalla} width={1600} height={1000} fps={24} durationInFrames={240} defaultProps={{modo: 'pedidos' as const}} />
    <Composition id="MadFactura" component={MadFactura} width={1240} height={1754} fps={24} durationInFrames={1} />
    <Composition id="MadEtiqueta" component={MadEtiqueta} width={600} height={300} fps={24} durationInFrames={1} defaultProps={{n: 340}} />
    <Composition id="MadRotulo" component={MadRotulo} width={800} height={500} fps={24} durationInFrames={1} />
    <Composition id="MadPizarra" component={MadPizarra} width={1400} height={900} fps={24} durationInFrames={1} />
    <Composition id="MadPantallaSeq" component={MadPantallaSeq} width={1600} height={1000} fps={24} durationInFrames={456} />
    <Composition id="Regalo" component={Regalo} width={1080} height={1920} fps={REG_FPS} durationInFrames={REG_DUR} defaultProps={{withAudio: true}} />
    <Still id="Festiva" component={Festiva} width={1080} height={1350} defaultProps={{img: 'estudio/regalo/sf/0146.png', corrimiento: -250, velo: '10,22,16', arriba: 'Felices', abajo: 'fiestas.', pie: 'Ítera', acento: '#FFD79A'}} />
    <Still id="FestivaCollage" component={FestivaCollage} width={1080} height={1350} defaultProps={{dia: 'fin' as const}} />
    <Composition id="Historia" component={Historia} width={1080} height={1920} fps={24} durationInFrames={168} defaultProps={{dir: 'estudio/regalo/frames', desde: 300, hasta: 467, tono: 'oscuro' as const, top: 360, lineas: [{texto: 'Historia', size: 120}]}} />
    <Composition id="Cuarta" component={Cuarta} width={1080} height={1920} fps={24} durationInFrames={CUA_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Carrito" component={Carrito} width={1080} height={1920} fps={24} durationInFrames={CARRITO_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Bruno" component={Bruno} width={1080} height={1920} fps={24} durationInFrames={BRUNO_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Novedades" component={Novedades} width={1080} height={1920} fps={24} durationInFrames={NOVEDADES_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Ultima" component={Ultima} width={1080} height={1920} fps={24} durationInFrames={ULTIMA_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Obra" component={Obra} width={1080} height={1920} fps={24} durationInFrames={OBRA_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Pagina" component={Pagina} width={1080} height={1920} fps={24} durationInFrames={PAGINA_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Diccionario" component={Diccionario} width={1080} height={1920} fps={24} durationInFrames={DICCIONARIO_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Direccion2" component={Direccion2} width={1080} height={1920} fps={24} durationInFrames={DIRECCION2_DUR} />
    <Composition id="Direccion" component={Direccion} width={1080} height={1920} fps={24} durationInFrames={DIRECCION_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Pesado" component={Pesado} width={1080} height={1920} fps={24} durationInFrames={PESADO_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Plato" component={Plato} width={1080} height={1920} fps={24} durationInFrames={PLATO_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Luz" component={Luz} width={1080} height={1920} fps={24} durationInFrames={LUZ_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Zapatos" component={Zapatos} width={1080} height={1920} fps={24} durationInFrames={ZAPATOS_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Cuaderno" component={Cuaderno} width={1080} height={1920} fps={24} durationInFrames={CUADERNO_DUR} />
    <Composition id="Palitos" component={Palitos} width={1080} height={1920} fps={24} durationInFrames={PALITOS_DUR} />
    <Composition id="Cemento" component={Cemento} width={1080} height={1920} fps={24} durationInFrames={CEMENTO_DUR} />
    <Composition id="Raul" component={Raul} width={1080} height={1920} fps={24} durationInFrames={RAUL_DUR} />
    <Composition id="Zappos" component={Zappos} width={1080} height={1920} fps={24} durationInFrames={ZAPPOS_DUR} />
    <Composition id="Parada" component={Parada} width={1080} height={1920} fps={24} durationInFrames={PARADA_DUR} />
    <Composition id="Tinta" component={Tinta} width={1080} height={1920} fps={24} durationInFrames={TINTA_DUR} />
    <Composition id="Qr" component={Qr} width={1080} height={1920} fps={24} durationInFrames={QR_DUR} />
    <Composition id="Nico" component={Nico} width={1080} height={1920} fps={24} durationInFrames={NICO_DUR} />
    <Composition id="Presupuesto" component={Presupuesto} width={1080} height={1920} fps={24} durationInFrames={PRESUPUESTO_DUR} />
    <Composition id="Preguntas" component={Preguntas} width={1080} height={1920} fps={24} durationInFrames={PREGUNTAS_DUR} />
    <Composition id="Torre" component={Torre} width={1080} height={1920} fps={24} durationInFrames={TORRE_DUR} />
    <Composition id="Cajon" component={Cajon} width={1080} height={1920} fps={24} durationInFrames={CAJON_DUR} />
    <Composition id="Carta" component={Carta} width={1080} height={1920} fps={24} durationInFrames={CARTA_DUR} />
    <Composition id="Turno" component={Turno} width={1080} height={1920} fps={24} durationInFrames={TURNO_DUR} />
    <Composition id="Traje" component={Traje} width={1080} height={1920} fps={24} durationInFrames={TRAJE_DUR} />
    <Composition id="Hotel" component={Hotel} width={1080} height={1920} fps={24} durationInFrames={HOTEL_DUR} />
    <Composition id="Planilla" component={Planilla} width={1080} height={1920} fps={24} durationInFrames={PLANILLA_DUR} />
    <Composition id="Inmobiliaria" component={Inmobiliaria} width={1080} height={1920} fps={24} durationInFrames={INMO_DUR} />
    <Composition id="Migracion" component={Migracion} width={1080} height={1920} fps={24} durationInFrames={MIGRACION_DUR} />
    <Composition id="Pagar" component={Pagar} width={1080} height={1920} fps={24} durationInFrames={PAGAR_DUR} />
    <Composition id="Mesa" component={Mesa} width={1080} height={1920} fps={24} durationInFrames={MESA_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Ticket" component={Ticket} width={1080} height={1920} fps={24} durationInFrames={TICKET_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Palabra" component={Palabra} width={1080} height={1920} fps={24} durationInFrames={PAL_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Estacion" component={Estacion} width={1080} height={1920} fps={24} durationInFrames={EST_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Imprenta" component={Imprenta} width={1080} height={1920} fps={IMP_FPS} durationInFrames={IMP_DUR} defaultProps={{withAudio: true}} />
    <Composition id="ImpWeb" component={ImpWeb} width={1600} height={1000} fps={24} durationInFrames={1} />
    <Composition id="ImpPliego" component={ImpPliego} width={1780} height={1140} fps={24} durationInFrames={1} />
    <Composition id="MadLed" component={MadLed} width={800} height={300} fps={24} durationInFrames={1} defaultProps={{hm: '03:12'}} />
    <Composition id="MadReloj" component={MadReloj} width={1000} height={1000} fps={24} durationInFrames={1} />
    <Composition id="Decidis" component={Decidis} width={1080} height={1920} fps={DEC_FPS} durationInFrames={DEC_DUR} defaultProps={{withAudio: true}} />
    <Composition id="Manos" component={Manos} width={1080} height={1920} fps={MANOS_FPS} durationInFrames={MANOS_DUR} defaultProps={{withAudio: true}} />
    <Composition id="PantallaManos" component={PantallaManos} width={PM_W} height={PM_H} fps={PM_FPS} durationInFrames={PM_DUR} />
    <Composition id="PruebaEstudioIA" component={PruebaEstudioIA} width={1080} height={1920} fps={60} durationInFrames={PRUEBA_IA_DURACION} />
    <Composition id="LaMaquina" component={Maquina} width={1080} height={1920} fps={60} durationInFrames={MAQUINA_DURATION}
      defaultProps={{withAudio: true, showSafeZone: false}} />
    <Composition id="Tipografico" component={Tipografico} width={1080} height={1920} fps={60} durationInFrames={TIPO_DURATION}
      defaultProps={{withAudio: true}} />
    <Still id="HojaBeto" component={HojaBeto} width={1080} height={1920} />
    <Composition id="CortoBeto" component={Corto} width={1080} height={1920} fps={30} durationInFrames={CORTO_DURATION}
      defaultProps={{withAudio: false}} />
    <Composition id="Collage" component={Collage} width={1080} height={1920} fps={30} durationInFrames={COLLAGE_DURATION}
      defaultProps={{withAudio: false}} />
    <Composition id="Conjunto" component={Conjunto} width={1080} height={1920} fps={30} durationInFrames={CONJUNTO_DURATION}
      defaultProps={{withAudio: false}} />
    <Composition id="Medida" component={Medida} width={1080} height={1920} fps={MEDIDA_FPS} durationInFrames={MEDIDA_DURATION}
      defaultProps={{withAudio: false}} />
    <Composition id="Evoluciono" component={Evoluciono} width={1080} height={1920} fps={EVO_FPS} durationInFrames={EVO_DURATION}
      defaultProps={{withAudio: false}} />
    <Composition id="UnaVez" component={UnaVez} width={1080} height={1920} fps={UNAVEZ_FPS} durationInFrames={UNAVEZ_DURATION} />
    <Composition id="Vidriera" component={Vidriera} width={1080} height={1920} fps={VIDRIERA_FPS} durationInFrames={VIDRIERA_DURATION} />
    <Composition id="Nudo" component={Nudo} width={1080} height={1920} fps={NUDO_FPS} durationInFrames={NUDO_DURATION} />
    <Composition id="VidrieraPantalla" component={Pantalla} width={PANTALLA_W} height={PANTALLA_H} fps={24} durationInFrames={360} />
    <Composition id="TableroDemo" component={TableroDemo} width={1600} height={1000} fps={24} durationInFrames={1} />
    <Composition id="VidrieraV2" component={VidrieraV2} width={1080} height={1920} fps={V2_FPS} durationInFrames={V2_DURATION} defaultProps={{dir: "estudio/vidriera2", withAudio: true}} />
    <Still id="ObjetoCollage" component={ObjetoCollage} width={1000} height={1000} defaultProps={{name: 'mano'}} />
    <Still id="EstiloMuestra" component={EstiloMuestra} width={1080} height={1920} defaultProps={{estilo: 'diario', label: true}} />
    <Still id="Portada" component={Portada} width={1080} height={1920} defaultProps={{fondo: "", titulo: ["Portada"], letra: "sans" as const}} />
    <Still id="Post" component={Post} width={1080} height={1350} defaultProps={samplePost} />
  </>
);
