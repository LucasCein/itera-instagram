"""
itera3d — biblioteca de producción 3D de Ítera (Blender 5 / Cycles), extraída de «Tu vidriera no cierra» v2.

Leé estandares/ESTANDAR_AUDIOVISUAL.md antes de usarla. Reutilizá la infraestructura (cámara, luz,
materiales, mockups, render), nunca el diseño completo de un video anterior.

Uso desde un script en scripts/estudio/:
    from itera3d import *            # base, materiales, geometría, luces, cámara, mockups, render
"""
try:
    import bpy  # noqa: F401
except ImportError:  # python3 normal (p. ej. itera3d.sonido): sin módulos de Blender
    bpy = None
if bpy is not None:
    from .base import *          # noqa: F401,F403
    from .materiales import *    # noqa: F401,F403
    from .geometria import *     # noqa: F401,F403
    from .luces import *         # noqa: F401,F403
    from .camara import *        # noqa: F401,F403
    from .mockups import *       # noqa: F401,F403
    from .render import *        # noqa: F401,F403
