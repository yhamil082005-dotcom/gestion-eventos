/* Datos iniciales (simulan la base de datos). Autor: Yhamil William Nina Calani */
const SEED = {
  usuarios: [
    {id:'U-01', ci:'7019495', nombre:'Juan Pérez', email:'juan@mail.com', telefono:'76268507'},
    {id:'U-02', ci:'9948144', nombre:'Ana Gómez', email:'ana@mail.com', telefono:'71234667'}
  ],
  organizadores: [
    {id:'ORG-01', id_usuario:'U-01', empresa:'Eventos Andes'},
    {id:'ORG-02', id_usuario:'U-02', empresa:'Fiesta Show'}
  ],
  categorias: [
    {id:'CAT-01', nombre:'Concierto'},
    {id:'CAT-02', nombre:'Conferencia'},
    {id:'CAT-03', nombre:'Teatro'}
  ],
  ubicaciones: [
    {id:'UBI-01', lugar:'Coliseo Cerrado', direccion:'Av. Landaeta', ciudad:'La Paz', lat:-16.5000, lng:-68.1300},
    {id:'UBI-02', lugar:'Teatro Municipal', direccion:'C. Genaro Sanjinés', ciudad:'La Paz', lat:-16.4960, lng:-68.1370}
  ],
  eventos: [
    {id:'EV-01', titulo:'Rock Fest', fecha:'2026-12-20', id_organizador:'ORG-01', id_categoria:'CAT-01', id_ubicacion:'UBI-01', precio:50, cupo:200, estado:'Publicado', color:'#E8336D'},
    {id:'EV-02', titulo:'Tech Talk Bolivia', fecha:'2026-12-22', id_organizador:'ORG-02', id_categoria:'CAT-02', id_ubicacion:'UBI-02', precio:50, cupo:120, estado:'Publicado', color:'#3A5BD9'}
  ],
  compras: [
    {id:'COM-01', id_usuario:'U-01', fecha:'2026-12-10', total:100},
    {id:'COM-02', id_usuario:'U-02', fecha:'2026-12-11', total:50}
  ],
  pagos: [
    {id:'PAG-01', id_compra:'COM-01', metodo:'Tarjeta', monto:100, estado:'Aprobado'},
    {id:'PAG-02', id_compra:'COM-02', metodo:'QR Bancario', monto:50, estado:'Aprobado'}
  ],
  entradas: [
    {id:'ENT-01', id_evento:'EV-01', id_compra:'COM-01', precio:50, codigo:'QR-0001', estado:'Válida'},
    {id:'ENT-02', id_evento:'EV-01', id_compra:'COM-01', precio:50, codigo:'QR-0002', estado:'Válida'},
    {id:'ENT-03', id_evento:'EV-02', id_compra:'COM-02', precio:50, codigo:'QR-0003', estado:'Usada'}
  ],
  asistentes: [
    {id:'ASI-01', id_entrada:'ENT-01', nombre:'Juan Pérez', ci:'7019495'},
    {id:'ASI-02', id_entrada:'ENT-02', nombre:'Dina Mamani', ci:'7019496'},
    {id:'ASI-03', id_entrada:'ENT-03', nombre:'Ana Gómez', ci:'9948144'}
  ],
  accesos: [
    {id:'ACC-01', id_entrada:'ENT-03', fecha_hora:'2026-12-22 18:30', puerta:'Puerta 1', resultado:'Permitido'}
  ]
};
