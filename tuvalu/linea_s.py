S={1:([(0,'c_rueda','entierra',.1,{'cam':'s1a'}),(4.0,'t_mesa','darwin',0,{'cam':'s1b'}),(8.35,'t_mesa','ruta',6.35,{'cam':'s1c'}),(12.05,'t_corte','agujero',0,{'cam':'s1d'}),(15.75,'c_costa','basura',1.3,{'cam':'s1e'}),(19.75,'c_costa','tili',1.0,{'cam':'s1f'}),(22.05,'c_rueda','crece',1.2,{'cam':'s1g'}),(24.65,'t_corte','v_cien',0,{}),(29.55,'c_maq','rompe',1.75,{'cam':'s1h'}),(33.5,'satelite','aleja',.8,{'cam':'s1i'}),(36.95,'c_maq','miran',1.9,{'cam':'s1j'}),(40.9,'c_rueda','entierra',3.3,{'cam':'s1k','rev':1}),(43.5,'c_maq','encaja',6.3,{'cam':'s1l'}),(46.2,'t_corte','torre',.6,{'cam':'s1m'}),(49.2,'c_rueda','crece2',3.2,{'cam':'s1n'})],54.4),
2:([(0,'islote','bomba',8.35,{'cam':'s2a'}),(4.45,'islote','bomba',.3,{'cam':'s2b'}),(6.2,'t_b','dos',.3,{'cam':'s2c'}),(11.35,'t_b','hunde',0,{'cam':'s2d'}),(15.,'t_mesa','diamantes',3.0,{'cam':'s2e'}),(19.4,'t_corte','v_enew',0,{}),(31.,'t_mesa','basalto',1.9,{'cam':'s2f'}),(36.3,'islote','bomba',2.3,{'cam':'s2g'}),(45.5,'islote','bomba',11.5,{'cam':'s2h'}),(51.2,'t_mesa','borra',0,{'cam':''})],54.9),
3:([(0,'pozo','cae',0,{}),(38.4,'t_b','principal',0+15.6-9.9,{'cam':'s3a'}),(48.3,'pozo','sube',0,{})],57.6)}
def tr(k):
    T,fin=S[k]
    for i,(a,sc,to,d,o) in enumerate(T):
        b=T[i+1][0] if i+1<len(T) else fin; yield round(a*24),round(b*24),sc,to,round(d*24),o
