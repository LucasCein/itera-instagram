# linea de tiempo del largo: (inicio, script, toma, desde dentro de la toma)
T=[(0,'t_corte','arranque',0),(15.2,'satelite','llega',0),(24.05,'t_b','hunde',0),(30.85,'t_mesa','darwin',0),(36.55,'c_rueda','entierra',0),(42.2,'satelite','arriba',0),(48.6,'t_b','aguja',0),(51.95,'t_corte','luz',0),(58.2,'t_b','aguja',9.4),(63.45,'t_b','principal',0),(90.6,'t_mesa','vaso',0),(97.7,'t_b','dos',0),(110.95,'t_corte','agujero',0),(114.5,'t_mesa','carta',0),(128.4,'t_mesa','ruta',0),(138.3,'t_mesa','granito',0),(142.5,'t_corte','esponja',0),(152.65,'t_corte','traba',0),(158.7,'c_costa','basura',0),(166.55,'c_costa','tili',0),(173.1,'t_mesa','gente',0),(189.9,'c_maq','rey',0),(200.75,'t_mesa','cuaderno',0),(210.9,'t_corte','baja',0),(219.65,'c_maq','parche',0),(222.5,'t_corte','ciento',0),(225.35,'c_maq','rompe',0),(234.4,'c_maq','miran',0),(241.7,'c_maq','encaja',0),(250.6,'c_rueda','crece',0),(257.3,'t_corte','revive',0),(263.2,'t_corte','torre',0),(277.2,'t_corte','fosiles',0),(286.9,'t_mesa','diamantes',0),(294.8,'c_costa','piedras',0),(305.4,'t_corte','enewetak',0),(318.95,'t_mesa','basalto',0),(329.6,'islote','bomba',0),(342.75,'t_corte','seiscientos',0),(351,'t_b','completo',0),(364.4,'satelite','pueblo',0),(370.4,'t_b','final',0),(377.2,'t_mesa','comparan',0),(390.25,'islote','crece',0),(401.5,'islote','marea',0),(418,'t_mesa','avion',0),(427.1,'islote','suelo',0),(434.15,'t_mesa','constit',0),(441.8,'t_b','final2',0),(449.5,'c_costa','placa',0),(453.3,'c_rueda','crece2',0),(462.7,'satelite','aleja',0)]
FIN=468.6
def tramos():
    for i,(a,sc,to,d) in enumerate(T):
        b=T[i+1][0] if i+1<len(T) else FIN; f0,f1=round(a*24),round(b*24); yield f0,f1,sc,to,round(d*24)
if __name__=='__main__':
    n=0
    for f0,f1,sc,to,d in tramos(): n+=f1-f0; print(f0,f1,sc,to,d,f1-f0)
    print(n)
