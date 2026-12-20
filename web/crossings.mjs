export const crossings = {
  ford:{name:'Vado de la Luna',left:'trail',right:'ruins',flag:'befriended',beast:'luma',
    clue:'Una nutria tiembla. En el agua, tu reflejo sonríe antes que vos.',
    title:'Una luz bajo el agua',text:'«¡Nixon!», grita el río con tu voz. La nutria se tapa los oídos. Entre sus astas apenas queda una chispa.',
    options:[['offer','Acercarle tu luz'],['call','Contestar al río']],
    retry:'Tu voz vuelve sin la última sílaba. La nutria te acerca su chispa. No quiere que hables.',
    result:'Luma confía en vos. Sumala en Criaturas. Sus huellas llegan a las ruinas.'},
  hollow:{name:'Hondonada de Esporas',left:'ruins',right:'grove',flag:'soothed',beast:'mora',
    clue:'Las gotas caen de a dos. Un búho golpea la corteza al mismo ritmo.',
    title:'El búho de musgo',text:'Mora custodia tres nidos vacíos. Dos golpes, un silencio. Dos golpes… Las alas se abren. Espera tu respuesta.',
    options:[['one','Dar un golpe'],['two','Dar dos golpes'],['three','Dar tres golpes']],
    retry:'El búho cubre los nidos. Escuchá bien: toc, toc… silencio. Toc, toc…',
    result:'Mora baja las alas. «La voz que te llamó viene del altar. No es el río». '},
  causeway:{name:'Calzada de Sal',left:'grove',right:'shrine',flag:'wardenWon',beast:'warden',
    clue:'Huellas de pinzas. El guardián lleva una campana sellada con sal.',
    result:'La sal se parte. El guardián deja pasar la voz de una niña: «Devolvenos el eco». '},
};
export const routes = {trail:'Sendero de las Raíces', ruins:'Ruinas de la Cascada',grove:'Bosque de los Hongos',shrine:'Santuario Inundado',
  icecave:'Cueva del Aliento Azul', workshop:'Taller del Puente Viejo',
  ...Object.fromEntries(Object.entries(crossings).map(([k,v])=>[k,v.name]))};
export const crossingFlags = Object.values(crossings).map(c=>c.flag);
export function storyFor(c,retry=false){
  return {title:c.title,text:retry?c.retry:c.text,options:c.options.map(([id,label])=>({id,label}))};
}
